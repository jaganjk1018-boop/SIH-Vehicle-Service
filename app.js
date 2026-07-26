/* ============================================================
   Advanced Vehicle Service Centre — Job Card & Billing Register
   High-Fidelity Application Logic (CRUD, Charts, AI Q&A)
   ============================================================ */

// App state
const state = {
  jobs: [],
  loaded: false,
  error: null,
  activeView: "view-dashboard",
  filters: {
    query: "",
    status: "all",
    outcome: "all",
    sort: "date-in-desc"
  },
  currentSelectedJobId: null,
  currentWorker: null
};

// Worker credentials
const WORKERS = [
  { id: "W-2026-0001", name: "Janakiraman E", password: "admin123" },
  { id: "W-2026-0002", name: "Suresh Kumar", password: "suresh123" },
  { id: "W-2026-0003", name: "Alexander Grand", password: "alex123" }
];

// UI Elements mapping
const els = {
  // Navigation
  navItems: document.querySelectorAll(".nav-item"),
  views: document.querySelectorAll(".app-view"),
  pageTitle: document.getElementById("page-title"),
  pageSubtitle: document.getElementById("page-subtitle"),
  headerMeta: document.getElementById("header-meta"),
  sidebarDbLabel: document.getElementById("sidebar-db-label"),
  
  // Dashboard Metrics
  kpiTotalRevenue: document.getElementById("kpi-total-revenue"),
  kpiRevenueSplit: document.getElementById("kpi-revenue-split"),
  kpiActiveJobs: document.getElementById("kpi-active-jobs"),
  kpiActiveSplit: document.getElementById("kpi-active-split"),
  kpiAvgTurnaround: document.getElementById("kpi-avg-turnaround"),
  kpiOnTimeRate: document.getElementById("kpi-on-time-rate"),
  kpiOnTimeSplit: document.getElementById("kpi-on-time-split"),

  // Job Cards list view
  searchInput: document.getElementById("search-input"),
  statusFilter: document.getElementById("status-filter"),
  outcomeFilter: document.getElementById("outcome-filter"),
  sortSelect: document.getElementById("sort-select"),
  btnCreateJob: document.getElementById("btn-create-job"),
  jobListTbody: document.getElementById("job-list-tbody"),
  jobListMobile: document.getElementById("job-list-mobile"),
  noResults: document.getElementById("no-results"),
  resultCount: document.getElementById("result-count"),
  
  // Detail Subview
  registerListPanel: document.getElementById("register-list-panel"),
  registerDetailPanel: document.getElementById("register-detail-panel"),
  backToListBtn: document.getElementById("back-to-list-btn"),
  
  // Invoice details
  detailJobId: document.getElementById("detail-job-id"),
  detailInvoiceStatus: document.getElementById("detail-invoice-status"),
  detailCustomer: document.getElementById("detail-customer"),
  detailVehicleNo: document.getElementById("detail-vehicle-no"),
  detailDateIn: document.getElementById("detail-date-in"),
  detailDateOut: document.getElementById("detail-date-out"),
  detailPromisedDays: document.getElementById("detail-promised-days"),
  detailTurnaround: document.getElementById("detail-turnaround"),
  detailOutcomeBadge: document.getElementById("detail-outcome-badge"),
  detailWorkDescription: document.getElementById("detail-work-description"),
  detailItemParts: document.getElementById("detail-item-parts"),
  detailItemLabour: document.getElementById("detail-item-labour"),
  detailItemTotal: document.getElementById("detail-item-total"),
  detailSubParts: document.getElementById("detail-sub-parts"),
  detailSubLabour: document.getElementById("detail-sub-labour"),
  detailSubtotal: document.getElementById("detail-subtotal"),
  detailCgst: document.getElementById("detail-cgst"),
  detailSgst: document.getElementById("detail-sgst"),
  detailGrandTotal: document.getElementById("detail-grand-total"),
  detailPartialWarning: document.getElementById("detail-partial-warning"),
  
  // Stepper timeline
  stepReceived: document.getElementById("step-received"),
  stepDiagnosis: document.getElementById("step-diagnosis"),
  stepParts: document.getElementById("step-parts"),
  stepProgress: document.getElementById("step-progress"),
  stepReady: document.getElementById("step-ready"),
  
  // Detail Actions
  btnDetailEdit: document.getElementById("btn-detail-edit"),
  btnDetailPrint: document.getElementById("btn-detail-print"),
  btnDetailDelete: document.getElementById("btn-detail-delete"),
  
  // Delay Risk Predictor
  riskProgress: document.getElementById("risk-progress"),
  riskScoreValue: document.getElementById("risk-score-value"),
  riskBadge: document.getElementById("risk-badge"),
  riskDescription: document.getElementById("risk-description"),
  
  // SMS Notification Simulator
  smsText: document.getElementById("sms-text"),
  btnSendSms: document.getElementById("btn-send-sms"),

  // AI Assistant Tab
  assistantSuggestedQs: document.getElementById("assistant-suggested-qs"),
  assistantChatViewport: document.getElementById("assistant-chat-viewport"),
  assistantChatForm: document.getElementById("assistant-chat-form"),
  assistantChatInput: document.getElementById("assistant-chat-input"),
  
  // Settings View
  btnResetDb: document.getElementById("btn-reset-db"),
  btnExportDb: document.getElementById("btn-export-db"),
  importDbFile: document.getElementById("import-db-file"),

  // Modal
  jobModal: document.getElementById("job-modal"),
  modalTitle: document.getElementById("modal-title"),
  modalCloseBtn: document.getElementById("modal-close-btn"),
  jobForm: document.getElementById("job-form"),
  modalJobIdVal: document.getElementById("modal-job-id-val"),
  formVehicleNo: document.getElementById("form-vehicle-no"),
  formCustomer: document.getElementById("form-customer"),
  formWorkDesc: document.getElementById("form-work-desc"),
  formPartsCost: document.getElementById("form-parts-cost"),
  formLabourCost: document.getElementById("form-labour-cost"),
  formStatus: document.getElementById("form-status"),
  formDateIn: document.getElementById("form-date-in"),
  formDateOut: document.getElementById("form-date-out"),
  formDateOutWrapper: document.getElementById("form-date-out-wrapper"),
  btnModalCancel: document.getElementById("btn-modal-cancel"),
  btnModalSubmit: document.getElementById("btn-modal-submit"),

  // Login & Session elements
  loginScreen: document.getElementById("login-screen"),
  appContainer: document.getElementById("app-container"),
  loginForm: document.getElementById("login-form"),
  loginWorkerId: document.getElementById("login-worker-id"),
  loginPassword: document.getElementById("login-password"),
  btnTogglePassword: document.getElementById("btn-toggle-password"),
  loginErrorMsg: document.getElementById("login-error-msg"),
  loginErrorText: document.getElementById("login-error-text"),
  loginSpinner: document.getElementById("login-spinner"),
  btnLoginSubmit: document.getElementById("btn-login-submit"),
  headerWorkerName: document.getElementById("header-worker-name"),
  headerWorkerId: document.getElementById("header-worker-id"),
  btnLogout: document.getElementById("btn-logout")
};

// Global Chart Instances to prevent overlap warnings
let statusChartInst = null;
let revenueChartInst = null;
let trendChartInst = null;

// Helpers
const money = (n) => n == null ? "—" : "₹" + Number(n).toLocaleString("en-IN");
const dateFmt = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";
const normalize = (s) => (s || "").toString().toLowerCase().trim();
function escapeHtml(str) {
  if (!str) return "";
  return str.toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Date calculations
function daysBetween(a, b) {
  if (!a || !b) return null;
  const ms = new Date(b) - new Date(a);
  return Math.max(0, Math.round(ms / (1000 * 60 * 60 * 24)));
}

// Calculate promised days based on job complexity
function getPromisedDays(workDesc) {
  const desc = normalize(workDesc);
  // Heavy repairs get 6 days
  if (/suspension|timing|denting|compressor|gearbox|clutch|engine/.test(desc)) {
    return 6;
  }
  // Simple repairs get 2 days
  if (/oil|filter|wiper|wash|battery|puncture|spark|bulb|radiator|exhaust/.test(desc)) {
    return 2;
  }
  // Medium repairs get 4 days
  return 4;
}

/* ---------------- Database Initialization (with LocalStorage) ---------------- */

const FIRST_NAMES = ["Suresh", "Ramesh", "Karthik", "Arun", "Vijay", "Prakash", "Senthil",
                     "Muthu", "Saravanan", "Dinesh", "Kavitha", "Priya", "Lakshmi", "Meena",
                     "Divya", "Anitha", "Ganesh", "Balaji", "Manoj", "Rajesh", "Vignesh",
                     "Sathya", "Gokul", "Naveen", "Bharath", "Sundar", "Kumar", "Elango"];
const LAST_NAMES = ["Kumar", "Raman", "Pillai", "Nair", "Moorthy", "Iyer", "Chezhian",
                    "Subramani", "Rajan", "Murthy", "", "", "R", "S", "K", ""];

const WORK_TEMPLATES = [
  ["Engine oil + filter change", 450, 300, 1],
  ["Front brake pad replacement", 1200, 500, 1],
  ["Rear brake shoe replacement", 900, 450, 1],
  ["Clutch plate replacement", 2800, 1500, 3],
  ["Full general service", 1600, 900, 2],
  ["AC gas refill + leak check", 1800, 600, 2],
  ["Puncture repair - rear tyre", 100, 100, 1],
  ["Puncture repair - front tyre", 100, 100, 1],
  ["Battery replacement", 3200, 200, 1],
  ["Wheel alignment + balancing", 0, 700, 1],
  ["Coolant top-up + radiator flush", 550, 400, 1],
  ["Suspension noise diagnosis + bush replacement", 1400, 800, 2],
  ["Headlight bulb + wiring fix", 350, 250, 1],
  ["Timing chain inspection + replacement", 4500, 2200, 4],
  ["Gearbox oil change", 700, 350, 1],
  ["Starter motor repair", 1900, 700, 2],
  ["Denting and painting - rear bumper", 3800, 2500, 4],
  ["AC compressor replacement", 6500, 1800, 4],
  ["Wiper blade replacement", 250, 100, 1],
  ["Full body wash + interior cleaning", 0, 500, 1],
  ["Spark plug replacement (set of 4)", 800, 300, 1],
  ["Fuel filter replacement", 600, 300, 1],
  ["Exhaust silencer repair", 1500, 600, 2],
  ["Steering rack leak repair", 3200, 1400, 3],
];

const STATUSES_WEIGHTED = [
  "completed", "completed", "completed", "completed", "completed", "completed", "completed",
  "in_progress", "in_progress", "awaiting_parts"
];

function generateDefaultJobsLocally() {
  console.warn("CORS/fetch restriction detected. Generating default 100-record dataset locally.");
  
  // Seedable LCG random generator
  let seed = 42;
  function random() {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  }
  
  const choice = (arr) => arr[Math.floor(random() * arr.length)];
  const randRange = (min, max) => Math.floor(random() * (max - min + 1)) + min;
  const randFloat = (min, max) => random() * (max - min) + min;
  
  const makeName = () => {
    const f = choice(FIRST_NAMES);
    const l = choice(LAST_NAMES);
    return (f + " " + l).trim();
  };
  
  const makeVehicleNo = () => {
    const letters = Array.from({length: 2}, () => choice("ABCDEFGHJKLMNPQRSTUVWXYZ")).join("");
    const digits = randRange(1000, 9999);
    const dist = choice(["09", "10", "11", "22", "29", "31", "38", "45", "66"]);
    return `TN-${dist}-${letters}-${digits}`;
  };
  
  const jobs = [];
  const startBaseDate = new Date(2026, 0, 1);
  
  for (let i = 1; i <= 100; i++) {
    const jobId = `JC-2026-${String(i).padStart(4, "0")}`;
    const vehicleNo = makeVehicleNo();
    const customer = makeName();
    const [desc, baseParts, baseLabour, daysNeeded] = choice(WORK_TEMPLATES);
    
    const partsCost = Math.max(0, Math.round(baseParts * randFloat(0.85, 1.2)));
    const labourCost = Math.max(0, Math.round(baseLabour * randFloat(0.85, 1.2)));
    
    // Check-in date within 205 days from Jan 1, 2026
    const checkinOffset = randRange(0, 205);
    const dateIn = new Date(startBaseDate.getTime() + checkinOffset * 24 * 60 * 60 * 1000);
    const dateInStr = dateIn.toISOString().split("T")[0];
    
    const status = choice(STATUSES_WEIGHTED);
    const promisedDays = daysNeeded <= 1 ? 2 : (daysNeeded <= 2 ? 4 : 6);
    const delayOption = choice([0, 0, 0, 1, 1, 2]);
    const actualDays = daysNeeded + delayOption;
    
    let dateOutStr = null;
    let outcome = null;
    
    if (status === "completed") {
      const dateOut = new Date(dateIn.getTime() + actualDays * 24 * 60 * 60 * 1000);
      dateOutStr = dateOut.toISOString().split("T")[0];
      outcome = actualDays <= promisedDays ? "on_time" : "delayed";
    } else if (status === "in_progress") {
      dateOutStr = null;
      outcome = null;
    } else { // awaiting_parts
      dateOutStr = null;
      outcome = "delayed";
    }
    
    jobs.push({
      job_id: jobId,
      vehicle_no: vehicleNo,
      customer: customer,
      work_description: desc,
      parts_cost: partsCost,
      labour_cost: labourCost,
      total: partsCost + labourCost,
      total_is_partial: false,
      date_in: dateInStr,
      date_out: dateOutStr,
      status: status,
      outcome: outcome
    });
  }
  
  // Overwrite specific test slots for awkward cases
  // 1) JC-2026-0031: missing parts_cost
  const r31 = jobs[30];
  r31.parts_cost = null;
  r31.total = r31.labour_cost;
  r31.total_is_partial = true;
  r31.work_description = "Clutch plate replacement";
  r31.job_id = "JC-2026-0031";
  
  // 2 & 3) Suresh Kumar similar names
  jobs[31].job_id = "JC-2026-0032";
  jobs[31].customer = "Suresh Kumar";
  jobs[31].vehicle_no = "TN-22-BF-4471";
  
  jobs[32].job_id = "JC-2026-0033";
  jobs[32].customer = "Suresh Kumar R";
  jobs[32].vehicle_no = "TN-22-BF-9902";
  
  // 4) JC-2026-0034: junk record
  jobs[33].job_id = "JC-2026-0034";
  jobs[33].vehicle_no = "N/A";
  jobs[33].customer = "Unknown";
  jobs[33].work_description = "";
  jobs[33].parts_cost = 0;
  jobs[33].labour_cost = 0;
  jobs[33].total = 0;
  jobs[33].total_is_partial = false;
  jobs[33].date_in = null;
  jobs[33].date_out = null;
  jobs[33].status = "awaiting_parts";
  jobs[33].outcome = null;
  
  return jobs;
}

async function initializeDatabase() {
  try {
    const cached = localStorage.getItem("jk_service_jobs");
    if (cached) {
      state.jobs = JSON.parse(cached);
      dbLoadSuccess();
    } else {
      els.headerMeta.textContent = "Fetching templates...";
      const res = await fetch("data/jobs.json");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error("Malformed JSON data");
      state.jobs = data;
      localStorage.setItem("jk_service_jobs", JSON.stringify(data));
      dbLoadSuccess();
    }
  } catch (err) {
    console.error("Fetch failed, generating local fallback database:", err);
    state.jobs = generateDefaultJobsLocally();
    localStorage.setItem("jk_service_jobs", JSON.stringify(state.jobs));
    dbLoadSuccess();
  }
}

function dbLoadSuccess() {
  state.loaded = true;
  els.headerMeta.textContent = `${state.jobs.length} cards connected`;
  els.sidebarDbLabel.textContent = "DB Connected (Local)";
  els.sidebarDbLabel.previousElementSibling.className = "status-indicator online";
  
  // Refresh UI data
  refreshAppUI();
}

function saveDatabase() {
  localStorage.setItem("jk_service_jobs", JSON.stringify(state.jobs));
  els.headerMeta.textContent = `${state.jobs.length} cards connected`;
}

function refreshAppUI() {
  renderList();
  calculateDashboardMetrics();
  updateCharts();
}

/* ---------------- SPA Navigation ---------------- */

els.navItems.forEach(item => {
  item.addEventListener("click", () => {
    // Nav styling
    els.navItems.forEach(btn => btn.classList.remove("active"));
    item.classList.add("active");
    
    // View styling
    const targetView = item.dataset.view;
    els.views.forEach(view => {
      if (view.id === targetView) {
        view.classList.add("active-view");
      } else {
        view.classList.remove("active-view");
      }
    });

    state.activeView = targetView;
    
    // Update headers dynamically
    updateHeaderLabels(targetView);

    // If leaving job view, hide detail panel by default
    if (targetView !== "view-register") {
      els.registerDetailPanel.classList.add("hidden");
      els.registerListPanel.classList.remove("hidden");
      state.currentSelectedJobId = null;
    }
    
    // Refresh items
    if (targetView === "view-dashboard") {
      calculateDashboardMetrics();
      updateCharts();
    }
  });
});

function updateHeaderLabels(viewId) {
  const titles = {
    "view-dashboard": { title: "Service Dashboard", subtitle: "Real-time statistics & business analytics" },
    "view-register": { title: "Job Card Register", subtitle: "Manage check-ins, billings, and outcomes" },
    "view-assistant": { title: "AI Service Assistant", subtitle: "Natural language query interface" },
    "view-settings": { title: "System Settings", subtitle: "Database administrative tasks & profile details" }
  };
  
  els.pageTitle.textContent = titles[viewId].title;
  els.pageSubtitle.textContent = titles[viewId].subtitle;
}

/* ---------------- Dashboard Metrics Calculation ---------------- */

function calculateDashboardMetrics() {
  if (!state.loaded || state.jobs.length === 0) return;

  let totalRevenue = 0;
  let partsRevenue = 0;
  let labourRevenue = 0;
  let activeJobs = 0;
  let inProgressCount = 0;
  let awaitingPartsCount = 0;
  
  let completedJobsCount = 0;
  let totalTurnaroundDays = 0;
  let onTimeCount = 0;
  let delayedCount = 0;

  state.jobs.forEach(j => {
    // Active counts
    if (j.status === "in_progress" || j.status === "awaiting_parts") {
      activeJobs++;
      if (j.status === "in_progress") inProgressCount++;
      if (j.status === "awaiting_parts") awaitingPartsCount++;
    }

    // Revenue totals (Excl. GST)
    const jobSubtotal = (j.parts_cost || 0) + (j.labour_cost || 0);
    const jobGst = jobSubtotal * 0.18;
    const jobTotal = jobSubtotal + jobGst;

    labourRevenue += (j.labour_cost || 0);
    if (j.parts_cost != null) {
      partsRevenue += j.parts_cost;
    }
    totalRevenue += jobTotal;

    // Completed metrics
    if (j.status === "completed") {
      completedJobsCount++;
      const tDays = daysBetween(j.date_in, j.date_out);
      if (tDays != null) totalTurnaroundDays += tDays;

      if (j.outcome === "on_time") onTimeCount++;
      if (j.outcome === "delayed") delayedCount++;
    }
  });

  // Render KPIs
  els.kpiTotalRevenue.textContent = money(totalRevenue);
  const baseRevenue = partsRevenue + labourRevenue;
  const gstRevenue = totalRevenue - baseRevenue;
  els.kpiRevenueSplit.textContent = `Base: ${money(baseRevenue)} | 18% GST: ${money(gstRevenue)}`;
  
  els.kpiActiveJobs.textContent = activeJobs;
  els.kpiActiveSplit.textContent = `In Progress: ${inProgressCount} | Awaiting Parts: ${awaitingPartsCount}`;
  
  const avgTurn = completedJobsCount > 0 ? (totalTurnaroundDays / completedJobsCount).toFixed(1) : "0.0";
  els.kpiAvgTurnaround.textContent = `${avgTurn} day${avgTurn === "1.0" ? "" : "s"}`;
  
  const onTimeRate = completedJobsCount > 0 ? Math.round((onTimeCount / completedJobsCount) * 100) : 0;
  els.kpiOnTimeRate.textContent = `${onTimeRate}%`;
  els.kpiOnTimeSplit.textContent = `${onTimeCount} on time | ${delayedCount} delayed`;
}

/* ---------------- Chart.js Visualizations ---------------- */

function updateCharts() {
  if (!state.loaded || state.activeView !== "view-dashboard") return;

  if (!window.Chart) {
    console.warn("Chart.js not loaded. Skipping chart rendering.");
    document.querySelectorAll(".chart-container").forEach(container => {
      if (!container.querySelector(".chart-offline-msg")) {
        const msg = document.createElement("div");
        msg.className = "chart-offline-msg";
        msg.style.cssText = "display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-dim);font-size:13px;border:1px dashed var(--line);border-radius:8px;";
        msg.textContent = "Visualization charts unavailable offline";
        container.appendChild(msg);
      }
    });
    return;
  }

  // 1. Status Chart Data
  const statusCounts = { completed: 0, in_progress: 0, awaiting_parts: 0 };
  let partsTotal = 0;
  let labourTotal = 0;
  
  // Trend by Month Analysis
  const monthlyData = {};

  state.jobs.forEach(j => {
    statusCounts[j.status] = (statusCounts[j.status] || 0) + 1;
    
    labourTotal += (j.labour_cost || 0);
    if (j.parts_cost != null) partsTotal += j.parts_cost;

    // Monthly aggregation
    if (j.date_in) {
      const d = new Date(j.date_in);
      const yearMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (!monthlyData[yearMonth]) {
        monthlyData[yearMonth] = { total: 0, on_time: 0, delayed: 0 };
      }
      monthlyData[yearMonth].total++;
      if (j.status === "completed") {
        if (j.outcome === "on_time") monthlyData[yearMonth].on_time++;
        if (j.outcome === "delayed") monthlyData[yearMonth].delayed++;
      }
    }
  });

  // Sort months chronologically
  const sortedMonths = Object.keys(monthlyData).sort();
  const checkinsArr = sortedMonths.map(m => monthlyData[m].total);
  const onTimeArr = sortedMonths.map(m => monthlyData[m].on_time);
  const delayedArr = sortedMonths.map(m => monthlyData[m].delayed);
  const monthLabels = sortedMonths.map(m => {
    const [y, mm] = m.split("-");
    const d = new Date(parseInt(y), parseInt(mm) - 1, 1);
    return d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
  });

  // Destroy previous instances to prevent sizing bugs
  if (statusChartInst) statusChartInst.destroy();
  if (revenueChartInst) revenueChartInst.destroy();
  if (trendChartInst) trendChartInst.destroy();

  // Status Doughnut Chart
  const statusCtx = document.getElementById("statusChart").getContext("2d");
  statusChartInst = new Chart(statusCtx, {
    type: "doughnut",
    data: {
      labels: ["Completed", "In Progress", "Awaiting Parts"],
      datasets: [{
        data: [statusCounts.completed, statusCounts.in_progress, statusCounts.awaiting_parts],
        backgroundColor: ["#16a34a", "#d97706", "#dc2626"],
        borderColor: "#ffffff",
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: "right", labels: { color: "#475569", font: { family: "Inter" } } }
      }
    }
  });

  // Revenue Pie/Bar
  const revCtx = document.getElementById("revenueChart").getContext("2d");
  revenueChartInst = new Chart(revCtx, {
    type: "pie",
    data: {
      labels: ["Parts Revenue", "Labour Revenue"],
      datasets: [{
        data: [partsTotal, labourTotal],
        backgroundColor: ["#2563eb", "#16a34a"],
        borderColor: "#ffffff",
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: "right", labels: { color: "#475569" } }
      }
    }
  });

  // Monthly checkins Stacked Chart
  const trendCtx = document.getElementById("trendChart").getContext("2d");
  trendChartInst = new Chart(trendCtx, {
    type: "bar",
    data: {
      labels: monthLabels,
      datasets: [
        {
          label: "Total Check-ins",
          data: checkinsArr,
          backgroundColor: "rgba(37, 99, 235, 0.2)",
          borderColor: "#2563eb",
          borderWidth: 1
        },
        {
          label: "Completed (On Time)",
          data: onTimeArr,
          backgroundColor: "#16a34a",
          stack: "completed"
        },
        {
          label: "Completed (Delayed)",
          data: delayedArr,
          backgroundColor: "#dc2626",
          stack: "completed"
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { ticks: { color: "#475569" }, grid: { color: "rgba(203, 213, 225, 0.4)" } },
        y: { ticks: { color: "#475569" }, grid: { color: "rgba(203, 213, 225, 0.4)" } }
      },
      plugins: {
        legend: { labels: { color: "#475569" } }
      }
    }
  });
}

/* ---------------- Sorting, Filtering, and Register Rendering ---------------- */

function matchesFilters(j, q, status, outcome) {
  // Query Match
  let queryOk = true;
  if (q) {
    const hay = [j.job_id, j.vehicle_no, j.customer, j.work_description].map(normalize).join(" | ");
    queryOk = hay.includes(q);
  }
  
  // Status Match
  let statusOk = true;
  if (status !== "all") {
    statusOk = j.status === status;
  }
  
  // Outcome Match
  let outcomeOk = true;
  if (outcome !== "all") {
    if (outcome === "in_progress") {
      outcomeOk = j.status !== "completed";
    } else {
      outcomeOk = j.outcome === outcome;
    }
  }

  return queryOk && statusOk && outcomeOk;
}

function getSortedJobs(jobsList) {
  const sortType = state.filters.sort;
  return [...jobsList].sort((a, b) => {
    if (sortType === "date-in-desc") {
      return new Date(b.date_in || 0) - new Date(a.date_in || 0);
    }
    if (sortType === "date-in-asc") {
      return new Date(a.date_in || 0) - new Date(b.date_in || 0);
    }
    if (sortType === "total-desc") {
      return (b.total || 0) - (a.total || 0);
    }
    if (sortType === "total-asc") {
      return (a.total || 0) - (b.total || 0);
    }
    if (sortType === "job-id-desc") {
      return b.job_id.localeCompare(a.job_id);
    }
    if (sortType === "job-id-asc") {
      return a.job_id.localeCompare(b.job_id);
    }
    return 0;
  });
}

function renderList() {
  if (!state.loaded) return;

  const q = normalize(state.filters.query);
  const status = state.filters.status;
  const outcome = state.filters.outcome;

  // Filter
  const filtered = state.jobs.filter(j => matchesFilters(j, q, status, outcome));
  // Sort
  const sorted = getSortedJobs(filtered);

  // Result Counter
  els.resultCount.textContent = `Showing ${sorted.length} of ${state.jobs.length} job cards`;

  if (sorted.length === 0) {
    els.noResults.classList.remove("hidden");
    els.jobListTbody.innerHTML = "";
    els.jobListMobile.innerHTML = "";
    return;
  } else {
    els.noResults.classList.add("hidden");
  }

  // Desktop Table Rendering
  els.jobListTbody.innerHTML = sorted.map(j => {
    const isPartial = j.total_is_partial;
    const statusLabel = j.status.replace("_", " ");
    return `
      <tr data-id="${j.job_id}">
        <td class="job-id-cell">${j.job_id}</td>
        <td class="veh-cell">${j.vehicle_no || "N/A"}</td>
        <td>${escapeHtml(j.customer)}</td>
        <td title="${escapeHtml(j.work_description)}">${escapeHtml(j.work_description) || "—"}</td>
        <td class="num">${money(j.parts_cost)}</td>
        <td class="num">${money(j.labour_cost)}</td>
        <td class="num ${isPartial ? "partial-flag" : ""}">${money(j.total)}</td>
        <td><span class="status-pill ${j.status}">${statusLabel}</span></td>
        <td class="actions-cell no-print">
          <button class="btn-icon edit" data-id="${j.job_id}" title="Edit Job Details"><i data-lucide="edit-2"></i></button>
          <button class="btn-icon delete" data-id="${j.job_id}" title="Delete Job Card"><i data-lucide="trash-2"></i></button>
        </td>
      </tr>
    `;
  }).join("");

  // Mobile Cards List Rendering
  els.jobListMobile.innerHTML = sorted.map(j => {
    const statusLabel = j.status.replace("_", " ");
    return `
      <div class="job-mobile-card" data-id="${j.job_id}">
        <div class="job-mobile-header">
          <span class="job-mobile-id">${j.job_id}</span>
          <span class="status-pill ${j.status}">${statusLabel}</span>
        </div>
        <div class="job-mobile-cust">${escapeHtml(j.customer)}</div>
        <div class="job-mobile-veh">${j.vehicle_no || "N/A"}</div>
        <div class="job-mobile-desc">${escapeHtml(j.work_description) || "—"}</div>
        <div class="job-mobile-footer">
          <span class="job-mobile-total ${j.total_is_partial ? "partial" : ""}">${money(j.total)}</span>
          <div class="actions-cell">
            <button class="btn-icon edit" data-id="${j.job_id}"><i data-lucide="edit-2"></i></button>
            <button class="btn-icon delete" data-id="${j.job_id}"><i data-lucide="trash-2"></i></button>
          </div>
        </div>
      </div>
    `;
  }).join("");

  // Re-initialize lucide icons inside dynamically added rows
  if (window.lucide) {
    lucide.createIcons();
  }
}

// Hook Search & Filters
els.searchInput.addEventListener("input", (e) => {
  state.filters.query = e.target.value;
  renderList();
});

els.statusFilter.addEventListener("change", (e) => {
  state.filters.status = e.target.value;
  renderList();
});

els.outcomeFilter.addEventListener("change", (e) => {
  state.filters.outcome = e.target.value;
  renderList();
});

els.sortSelect.addEventListener("change", (e) => {
  state.filters.sort = e.target.value;
  renderList();
});

// Click list to open detail
const openDetailRowHandler = (e) => {
  // If clicking edit/delete icons, don't trigger row open
  if (e.target.closest(".actions-cell")) {
    const btn = e.target.closest("button");
    const jobId = btn.dataset.id;
    if (btn.classList.contains("edit")) {
      openCreateEditModal(jobId);
    } else if (btn.classList.contains("delete")) {
      confirmDeleteJobCard(jobId);
    }
    return;
  }
  
  const tr = e.target.closest("tr");
  const card = e.target.closest(".job-mobile-card");
  const row = tr || card;
  if (row) {
    openDetailPanel(row.dataset.id);
  }
};

els.jobListTbody.addEventListener("click", openDetailRowHandler);
els.jobListMobile.addEventListener("click", openDetailRowHandler);

/* ---------------- Detail Panel Invoice Rendering & Analytics ---------------- */

function openDetailPanel(jobId) {
  const job = state.jobs.find(j => j.job_id === jobId);
  if (!job) return;

  state.currentSelectedJobId = jobId;

  // Title / Headers
  els.detailJobId.textContent = job.job_id;
  els.detailInvoiceStatus.className = `status-pill ${job.status}`;
  els.detailInvoiceStatus.textContent = job.status.replace("_", " ");
  
  els.detailCustomer.textContent = job.customer;
  els.detailVehicleNo.textContent = job.vehicle_no || "N/A";
  els.detailDateIn.textContent = dateFmt(job.date_in);
  els.detailDateOut.textContent = dateFmt(job.date_out);
  
  els.detailWorkDescription.textContent = job.work_description || "No description on file.";

  // Stepper highlight
  updateWorkflowStepper(job.status);

  // Billing
  const partsCost = job.parts_cost || 0;
  const labourCost = job.labour_cost || 0;
  const subtotal = partsCost + labourCost;
  const cgst = subtotal * 0.09;
  const sgst = subtotal * 0.09;
  const grandTotal = subtotal + cgst + sgst;

  els.detailItemParts.textContent = money(job.parts_cost);
  els.detailItemLabour.textContent = money(job.labour_cost);
  els.detailItemTotal.textContent = money(subtotal);
  
  els.detailSubParts.textContent = money(job.parts_cost);
  els.detailSubLabour.textContent = money(job.labour_cost);
  els.detailSubtotal.textContent = money(subtotal);
  els.detailCgst.textContent = money(cgst);
  els.detailSgst.textContent = money(sgst);
  els.detailGrandTotal.textContent = money(grandTotal);

  // Promised vs Turnaround Details
  const promised = getPromisedDays(job.work_description);
  els.detailPromisedDays.textContent = `${promised} day${promised === 1 ? "" : "s"}`;
  
  const turnaround = daysBetween(job.date_in, job.date_out);
  if (job.status !== "completed") {
    els.detailTurnaround.textContent = "In Progress";
    els.detailOutcomeBadge.className = "badge";
    els.detailOutcomeBadge.style.display = "none";
  } else {
    els.detailTurnaround.textContent = turnaround != null ? `${turnaround} day${turnaround === 1 ? "" : "s"}` : "—";
    els.detailOutcomeBadge.style.display = "inline-block";
    if (job.outcome === "on_time") {
      els.detailOutcomeBadge.className = "badge on_time";
      els.detailOutcomeBadge.textContent = "On Time";
    } else {
      els.detailOutcomeBadge.className = "badge delayed";
      els.detailOutcomeBadge.textContent = "Delayed";
    }
  }

  // Partial Alert
  if (job.total_is_partial) {
    els.detailPartialWarning.classList.remove("hidden");
  } else {
    els.detailPartialWarning.classList.add("hidden");
  }

  // Delay Risk Analysis calculation
  calculateDelayRiskForecast(job, promised);

  // WhatsApp Alert Simulation Message
  const statusTxt = job.status.replace("_", " ");
  let msg = `Hi ${job.customer}, your vehicle ${job.vehicle_no} is currently ${statusTxt} at JK Auto.\n`;
  msg += `Work Details: ${job.work_description || "Service repairs"}\n`;
  msg += `Invoice Amount: ${money(grandTotal)}`;
  if (job.total_is_partial) msg += ` (Estimate, parts pending)`;
  msg += `\nTrack details: jkauto.in/${job.job_id}`;
  els.smsText.value = msg;

  // View switch
  els.registerListPanel.classList.add("hidden");
  els.registerDetailPanel.classList.remove("hidden");
  
  // Re-create icons
  if (window.lucide) {
    lucide.createIcons();
  }
}

function updateWorkflowStepper(status) {
  // Clear classes
  const steps = [els.stepReceived, els.stepDiagnosis, els.stepParts, els.stepProgress, els.stepReady];
  steps.forEach(step => {
    step.className = "step";
    step.querySelector(".step-icon").innerHTML = "";
  });

  // Map state numbers
  let activeStepIdx = 0;
  if (status === "in_progress") {
    activeStepIdx = 3; // Index in steps array (0-based)
  } else if (status === "awaiting_parts") {
    activeStepIdx = 2;
  } else if (status === "completed") {
    activeStepIdx = 4;
  }

  steps.forEach((step, idx) => {
    const iconWrapper = step.querySelector(".step-icon");
    if (idx < activeStepIdx) {
      step.classList.add("step-completed");
      iconWrapper.innerHTML = `<i data-lucide="check"></i>`;
    } else if (idx === activeStepIdx) {
      step.classList.add("step-active");
      if (status === "completed") {
        iconWrapper.innerHTML = `<i data-lucide="package"></i>`;
      } else if (status === "in_progress") {
        iconWrapper.innerHTML = `<i data-lucide="wrench"></i>`;
      } else {
        iconWrapper.innerHTML = `<i data-lucide="box"></i>`;
      }
    } else {
      // Diagnostic or Received
      if (idx === 0) iconWrapper.innerHTML = `<i data-lucide="clipboard"></i>`;
      if (idx === 1) iconWrapper.innerHTML = `<i data-lucide="search"></i>`;
      if (idx === 2) iconWrapper.innerHTML = `<i data-lucide="box"></i>`;
      if (idx === 3) iconWrapper.innerHTML = `<i data-lucide="wrench"></i>`;
      if (idx === 4) iconWrapper.innerHTML = `<i data-lucide="package"></i>`;
    }
  });
}

function calculateDelayRiskForecast(job, promisedDays) {
  let score = 0;
  let explanation = "";
  let badge = "LOW";
  let color = "var(--green)";

  if (job.status === "completed") {
    score = 0;
    explanation = "This job card is fully completed. Delivering outcomes are officially locked in.";
    badge = "LOCKED";
  } else {
    // Current duration since entry
    const daysIn = daysBetween(job.date_in, new Date());
    
    if (job.status === "awaiting_parts") {
      score = 85;
      explanation = `Vehicle has been waiting for part supplies. Estimated shipment delays add a 85% probability of missing the ${promisedDays}-day schedule.`;
      badge = "HIGH";
      color = "var(--red)";
    } else if (daysIn >= promisedDays) {
      score = 100;
      explanation = `This job has been active for ${daysIn} days, exceeding the promised limit of ${promisedDays} days. It is now officially delayed.`;
      badge = "OVERDUE";
      color = "var(--red)";
    } else if (daysIn >= promisedDays - 1) {
      score = 75;
      explanation = `Only 1 day left before the delivery target. Progress is monitored under elevated delay warning level (75%).`;
      badge = "HIGH";
      color = "var(--red)";
    } else if (daysIn >= promisedDays - 2) {
      score = 45;
      explanation = `Standard workload. Job has been running for ${daysIn}/${promisedDays} days. Progress is on track with a moderate 45% risk warning.`;
      badge = "MEDIUM";
      color = "var(--amber)";
    } else {
      score = 15;
      explanation = `Job check-in is recent (${daysIn} days active). Plenty of buffer remains compared to the ${promisedDays} promised days.`;
      badge = "LOW";
      color = "var(--green)";
    }
  }

  // Update UI Elements
  els.riskScoreValue.textContent = `${score}%`;
  els.riskProgress.style.background = `conic-gradient(${color} ${score}%, var(--line) 0%)`;
  
  els.riskBadge.textContent = badge;
  els.riskBadge.className = `risk-badge ${badge.toLowerCase()}`;
  els.riskDescription.textContent = explanation;
}

els.backToListBtn.addEventListener("click", () => {
  els.registerDetailPanel.classList.add("hidden");
  els.registerListPanel.classList.remove("hidden");
  state.currentSelectedJobId = null;
});

els.btnSendSms.addEventListener("click", () => {
  const job = state.jobs.find(j => j.job_id === state.currentSelectedJobId);
  if (!job) return;
  alert(`SIMULATION SENT:\nNotification SMS text successfully sent to ${job.customer} (${job.vehicle_no}) via WhatsApp Gateway API!`);
});

// Print dialog handler
els.btnDetailPrint.addEventListener("click", () => {
  window.print();
});

// Delete inside details
els.btnDetailDelete.addEventListener("click", () => {
  if (state.currentSelectedJobId) {
    confirmDeleteJobCard(state.currentSelectedJobId);
  }
});

// Edit inside details
els.btnDetailEdit.addEventListener("click", () => {
  if (state.currentSelectedJobId) {
    openCreateEditModal(state.currentSelectedJobId);
  }
});

/* ---------------- CRUD: Job Card Form Operations ---------------- */

function generateNextJobId() {
  let maxNum = 0;
  state.jobs.forEach(j => {
    const match = j.job_id.match(/JC-2026-(\d+)/);
    if (match) {
      const num = parseInt(match[1]);
      if (num > maxNum) maxNum = num;
    }
  });
  const nextNum = maxNum + 1;
  return `JC-2026-${String(nextNum).padStart(4, "0")}`;
}

function openCreateEditModal(jobId = null) {
  // Clear forms
  els.jobForm.reset();
  
  // Set Date Checked In default to today
  const todayStr = new Date().toISOString().substring(0, 10);
  els.formDateIn.value = todayStr;

  if (jobId) {
    // EDIT MODE
    const job = state.jobs.find(j => j.job_id === jobId);
    if (!job) return;
    
    els.modalTitle.textContent = `Edit Job Card: ${job.job_id}`;
    els.modalJobIdVal.value = job.job_id;
    els.formVehicleNo.value = job.vehicle_no || "";
    els.formCustomer.value = job.customer || "";
    els.formWorkDesc.value = job.work_description || "";
    els.formPartsCost.value = job.parts_cost != null ? job.parts_cost : "";
    els.formLabourCost.value = job.labour_cost || 0;
    els.formStatus.value = job.status || "in_progress";
    els.formDateIn.value = job.date_in || todayStr;
    
    if (job.status === "completed") {
      els.formDateOutWrapper.style.display = "block";
      els.formDateOut.value = job.date_out || todayStr;
      els.formDateOut.required = true;
    } else {
      els.formDateOutWrapper.style.display = "none";
      els.formDateOut.value = "";
      els.formDateOut.required = false;
    }
  } else {
    // CREATE MODE
    els.modalTitle.textContent = "Create New Job Card";
    els.modalJobIdVal.value = "";
    els.formDateOutWrapper.style.display = "none";
    els.formDateOut.value = "";
    els.formDateOut.required = false;
  }
  
  els.jobModal.classList.remove("hidden");
}

function closeJobModal() {
  els.jobModal.classList.add("hidden");
  els.jobForm.reset();
}

els.btnCreateJob.addEventListener("click", () => openCreateEditModal());
els.modalCloseBtn.addEventListener("click", closeJobModal);
els.btnModalCancel.addEventListener("click", closeJobModal);

// Toggle date out field based on status choice
els.formStatus.addEventListener("change", (e) => {
  if (e.target.value === "completed") {
    els.formDateOutWrapper.style.display = "block";
    els.formDateOut.value = new Date().toISOString().substring(0, 10);
    els.formDateOut.required = true;
  } else {
    els.formDateOutWrapper.style.display = "none";
    els.formDateOut.value = "";
    els.formDateOut.required = false;
  }
});

els.jobForm.addEventListener("submit", (e) => {
  e.preventDefault();
  
  const jobId = els.modalJobIdVal.value;
  const vehicle = els.formVehicleNo.value.trim().toUpperCase();
  const customerName = els.formCustomer.value.trim();
  const work = els.formWorkDesc.value.trim();
  const partsVal = els.formPartsCost.value === "" ? null : parseFloat(els.formPartsCost.value);
  const labourVal = parseFloat(els.formLabourCost.value) || 0;
  const statusVal = els.formStatus.value;
  const dateInVal = els.formDateIn.value;
  
  let dateOutVal = null;
  let outcomeVal = null;

  if (statusVal === "completed") {
    dateOutVal = els.formDateOut.value;
    const promised = getPromisedDays(work);
    const turnaround = daysBetween(dateInVal, dateOutVal);
    outcomeVal = (turnaround != null && turnaround <= promised) ? "on_time" : "delayed";
  } else if (statusVal === "awaiting_parts") {
    outcomeVal = "delayed"; // Already delayed
  }

  const calculatedTotal = partsVal != null ? (partsVal + labourVal) : labourVal;
  const partialFlag = partsVal == null;

  if (jobId) {
    // UPDATE
    const jobIdx = state.jobs.findIndex(j => j.job_id === jobId);
    if (jobIdx !== -1) {
      state.jobs[jobIdx] = {
        ...state.jobs[jobIdx],
        vehicle_no: vehicle,
        customer: customerName,
        work_description: work,
        parts_cost: partsVal,
        labour_cost: labourVal,
        total: calculatedTotal,
        total_is_partial: partialFlag,
        date_in: dateInVal,
        date_out: dateOutVal,
        status: statusVal,
        outcome: outcomeVal
      };
      
      // If editing details, refresh panel
      if (state.currentSelectedJobId === jobId) {
        openDetailPanel(jobId);
      }
    }
  } else {
    // CREATE
    const nextId = generateNextJobId();
    const newJob = {
      job_id: nextId,
      vehicle_no: vehicle,
      customer: customerName,
      work_description: work,
      parts_cost: partsVal,
      labour_cost: labourVal,
      total: calculatedTotal,
      total_is_partial: partialFlag,
      date_in: dateInVal,
      date_out: dateOutVal,
      status: statusVal,
      outcome: outcomeVal
    };
    
    state.jobs.unshift(newJob); // Put on top
    
    // Confetti shower if creating a completed job!
    if (statusVal === "completed" && typeof confetti === "function") {
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
    }
  }

  saveDatabase();
  refreshAppUI();
  closeJobModal();
});

function confirmDeleteJobCard(jobId) {
  if (confirm(`Are you absolutely sure you want to permanently delete Job Card ${jobId}? This action cannot be undone.`)) {
    state.jobs = state.jobs.filter(j => j.job_id !== jobId);
    saveDatabase();
    
    // If inside detail view of this job, return back to register list
    if (state.currentSelectedJobId === jobId) {
      els.registerDetailPanel.classList.add("hidden");
      els.registerListPanel.classList.remove("hidden");
      state.currentSelectedJobId = null;
    }
    
    refreshAppUI();
  }
}

/* ---------------- Settings & Database Management ---------------- */

// Reset factory data
els.btnResetDb.addEventListener("click", () => {
  if (confirm("WARNING: This will clear all edits and reset the register back to the default 100 sample records. Continue?")) {
    localStorage.removeItem("jk_service_jobs");
    state.jobs = [];
    state.loaded = false;
    initializeDatabase();
    
    // If details panel is open, close it
    els.registerDetailPanel.classList.add("hidden");
    els.registerListPanel.classList.remove("hidden");
    state.currentSelectedJobId = null;
    
    setTimeout(() => {
      alert("Database successfully reset to original 100-record dataset!");
    }, 200);
  }
});

// Export JSON database
els.btnExportDb.addEventListener("click", () => {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state.jobs, null, 2));
  const dlAnchorElem = document.createElement('a');
  dlAnchorElem.setAttribute("href", dataStr);
  dlAnchorElem.setAttribute("download", `jk_auto_db_backup_${new Date().toISOString().substring(0, 10)}.json`);
  dlAnchorElem.click();
});

// Import JSON database
els.importDbFile.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = function(evt) {
    try {
      const parsed = JSON.parse(evt.target.result);
      if (!Array.isArray(parsed)) throw new Error("File structure is not a JSON Array");
      
      if (confirm(`Successfully read ${parsed.length} records. Do you want to overwrite your current database?`)) {
        state.jobs = parsed;
        saveDatabase();
        refreshAppUI();
        
        els.registerDetailPanel.classList.add("hidden");
        els.registerListPanel.classList.remove("hidden");
        state.currentSelectedJobId = null;
        
        alert("Database successfully imported and saved!");
      }
    } catch (err) {
      alert(`Import failed: ${err.message || "Invalid JSON structure"}`);
    }
  };
  reader.readAsText(file);
});

/* ============================================================
   AI CHATBOT ASSISTANT — Intent Parser & Natural Language Q&A
   ============================================================ */

const SUGGESTED_QUERIES = [
  "What is the total revenue?",
  "How many jobs are delayed?",
  "Details for JC-2026-0031",
  "Status of TN-22-BF-4471",
  "Jobs for Suresh Kumar",
  "Show average turnaround time",
  "Is there any risk for JC-2026-0033?"
];

function setupAssistantSuggested() {
  els.assistantSuggestedQs.innerHTML = SUGGESTED_QUERIES.map(q => `
    <button type="button">${q}</button>
  `).join("");

  els.assistantSuggestedQs.addEventListener("click", (e) => {
    if (e.target.tagName === "BUTTON") {
      els.assistantChatInput.value = e.target.textContent;
      els.assistantChatForm.dispatchEvent(new Event("submit"));
    }
  });
}

function appendChatBubble(text, sender) {
  const bubble = document.createElement("div");
  bubble.className = `chat-bubble ${sender}`;
  bubble.textContent = text;
  
  els.assistantChatViewport.appendChild(bubble);
  
  // Auto scroll
  els.assistantChatViewport.scrollTop = els.assistantChatViewport.scrollHeight;
  return bubble;
}

// Token finders
function extractJobIdToken(text) {
  const match = text.match(/jc[\s-]?20\d{2}[\s-]?0*\d{1,4}/i);
  if (match) {
    const digits = match[0].match(/\d+/g).join("");
    const num = digits.slice(4);
    const padded = num.padStart(4, "0");
    return `JC-${digits.slice(0, 4)}-${padded}`;
  }
  return null;
}

function extractVehicleToken(text) {
  const match = text.match(/tn[\s-]?\d{2}[\s-]?[a-z]{1,2}[\s-]?\d{3,4}/i);
  if (match) {
    const parts = match[0].toUpperCase().match(/[A-Z]+|\d+/g);
    return `TN-${parts[1]}-${parts[2]}-${parts[3]}`;
  }
  return null;
}

function extractCustomerToken(text) {
  const names = [...new Set(state.jobs.map(j => j.customer))].sort((a, b) => b.length - a.length);
  const normText = normalize(text);
  for (const name of names) {
    if (name && normText.includes(normalize(name))) {
      return name;
    }
  }
  return null;
}

// Intent Core Parser & Answerer
function generateAssistantAnswer(rawQ) {
  const q = normalize(rawQ);
  if (!q) return "Please ask a question about job status, cost, customer cards, or billing metrics.";

  const jToken = extractJobIdToken(q);
  const vToken = extractVehicleToken(q);
  const cToken = extractCustomerToken(q);

  // 1. REVENUE QUERY
  if (/revenue|total billed|income|financial|earnings|parts cost|labour cost/.test(q)) {
    let baseParts = 0, baseLabour = 0;
    state.jobs.forEach(j => {
      baseLabour += (j.labour_cost || 0);
      if (j.parts_cost != null) {
        baseParts += j.parts_cost;
      }
    });
    const subtotal = baseParts + baseLabour;
    const cgst = subtotal * 0.09;
    const sgst = subtotal * 0.09;
    const grandTotal = subtotal + cgst + sgst;
    
    return `Financial Statement:\n- Subtotal (Excl. Tax): ${money(subtotal)}\n- CGST (9%): ${money(cgst)}\n- SGST (9%): ${money(sgst)}\n- Total Revenue (Incl. GST): ${money(grandTotal)}\n- Parts Billing: ${money(baseParts)} | Labour Billing: ${money(baseLabour)}\n- Aggregated across ${state.jobs.length} active service cards.`;
  }

  // 2. AVERAGE TURNAROUND
  if (/turnaround|average days|how long|promised days|delivery duration/.test(q)) {
    let completedCount = 0;
    let totalDays = 0;
    state.jobs.forEach(j => {
      if (j.status === "completed") {
        completedCount++;
        const days = daysBetween(j.date_in, j.date_out);
        if (days != null) totalDays += days;
      }
    });
    const avg = completedCount > 0 ? (totalDays / completedCount).toFixed(1) : 0;
    return `Average repair turnaround time is ${avg} days calculated across ${completedCount} completed repair works.`;
  }

  // 3. RISK QUERY SPECIFIC
  if (/risk|prediction|delay probability|forecast/.test(q) && jToken) {
    const job = state.jobs.find(j => j.job_id === jToken);
    if (!job) return `I couldn't find a record matching ${jToken}.`;
    
    if (job.status === "completed") {
      return `${job.job_id} is completed. There is no delay risk. Outcome was "${job.outcome.replace("_", " ")}".`;
    }
    
    const promised = getPromisedDays(job.work_description);
    const daysIn = daysBetween(job.date_in, new Date());
    
    if (job.status === "awaiting_parts") {
      return `${job.job_id} (${job.customer}): Risk is HIGH (85%). Vehicle is awaiting parts.`;
    } else if (daysIn >= promised) {
      return `${job.job_id}: Risk is OVERDUE (100%). Already active for ${daysIn}/${promised} days.`;
    } else {
      return `${job.job_id}: Risk is LOW (${daysIn >= promised - 2 ? "45" : "15"}%). Currently ${daysIn} days in progress, threshold ${promised} days.`;
    }
  }

  // 4. DELAYED LIST
  if (/which.*delayed|show delayed|delayed jobs|late deliveries/.test(q)) {
    const delayed = state.jobs.filter(j => j.status === "completed" && j.outcome === "delayed");
    if (delayed.length === 0) return "Great news! There are zero recorded delayed completions in the database.";
    
    const lines = delayed.map(j => `- ${j.job_id} (${j.vehicle_no}): ${j.customer} — ${j.work_description}`);
    return `We have ${delayed.length} delayed jobs in history:\n${lines.join("\n")}`;
  }

  // 5. JOB ID LOOKUP
  if (jToken) {
    const job = state.jobs.find(j => j.job_id === jToken);
    if (!job) return `I couldn't find a Job Card matching ID "${jToken}".`;
    
    const isP = job.total_is_partial;
    const partsCost = job.parts_cost || 0;
    const labourCost = job.labour_cost || 0;
    const subtotal = partsCost + labourCost;
    const cgst = subtotal * 0.09;
    const sgst = subtotal * 0.09;
    const grandTotal = subtotal + cgst + sgst;
    
    const partsLabel = isP ? "Estimating" : money(job.parts_cost);
    const outcomes = job.outcome ? `Outcome: ${job.outcome.replace("_", " ")}` : "Outcome: pending";
    
    return `Job Details for ${job.job_id}:
- Customer: ${job.customer}
- Vehicle No: ${job.vehicle_no || "N/A"}
- Work: ${job.work_description || "No description"}
- Status: ${job.status.replace("_", " ")}
- Parts: ${partsLabel} | Labour: ${money(job.labour_cost)}
- Subtotal (Excl. GST): ${money(subtotal)}${isP ? " (Partial)*" : ""}
- GST (18%): ${money(cgst + sgst)}
- Grand Total (Incl. GST): ${money(grandTotal)}
- ${outcomes}`;
  }

  // 6. VEHICLE NO LOOKUP
  if (vToken) {
    const job = state.jobs.find(j => j.vehicle_no === vToken);
    if (!job) return `I couldn't locate any records for Vehicle Number "${vToken}".`;
    
    const partsCost = job.parts_cost || 0;
    const labourCost = job.labour_cost || 0;
    const subtotal = partsCost + labourCost;
    const grandTotal = subtotal * 1.18;
    
    return `Vehicle ${vToken} is linked to ${job.job_id}. Status: "${job.status.replace("_", " ")}". Total Billing (Incl. GST): ${money(grandTotal)}. Customer: ${job.customer}.`;
  }

  // 7. CUSTOMER SEARCH (Strict scoping check for Suresh Kumar vs Suresh Kumar R)
  if (cToken) {
    // Scopes to exact match name
    const jobs = state.jobs.filter(j => j.customer === cToken);
    if (jobs.length === 0) return `I don't see any job cards filed under "${cToken}".`;
    
    const lines = jobs.map(j => `- ${j.job_id}: ${j.work_description || "General Servicing"} (${j.status.replace("_", " ")}, ${money(j.total)})`);
    return `Found ${jobs.length} card${jobs.length === 1 ? "" : "s"} for customer "${cToken}":\n${lines.join("\n")}`;
  }

  // 8. STATUS COUNTS
  if (/how many.*in progress|how many.*progress/.test(q)) {
    const count = state.jobs.filter(j => j.status === "in_progress").length;
    return `There are currently ${count} job cards "in progress".`;
  }
  if (/how many.*awaiting|how many.*parts/.test(q)) {
    const count = state.jobs.filter(j => j.status === "awaiting_parts").length;
    return `There are currently ${count} job cards "awaiting parts".`;
  }
  if (/how many.*completed|how many.*complete/.test(q)) {
    const count = state.jobs.filter(j => j.status === "completed").length;
    return `There are currently ${count} job cards "completed".`;
  }

  // FALLBACK
  return `I'm sorry, I don't have instructions to answer that query. Try asking:
- "What is the total revenue?"
- "Jobs for Suresh Kumar" (stress-tests name matching)
- "Status of TN-22-BF-4471"
- "Details for JC-2026-0031"
- "Is there any risk for JC-2026-0033?"
- "Which jobs are delayed?"`;
}

els.assistantChatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const q = els.assistantChatInput.value.trim();
  if (!q) return;

  // Append user bubble
  appendChatBubble(q, "user");
  els.assistantChatInput.value = "";

  if (!state.loaded) {
    appendChatBubble("Database is currently unavailable. Try again shortly.", "bot");
    return;
  }

  // Simulate AI Typing Animation
  const typingBubble = appendChatBubble("Typing", "bot typing");
  
  setTimeout(() => {
    // Remove typing bubble and append actual answer
    typingBubble.remove();
    const answerStr = generateAssistantAnswer(q);
    appendChatBubble(answerStr, "bot");
  }, 600);
});

/* ---------------- Session & Authentication ---------------- */

function validateWorkerSession() {
  if (state.currentWorker) {
    els.headerWorkerName.textContent = state.currentWorker.name;
    els.headerWorkerId.textContent = state.currentWorker.id;
    els.loginScreen.classList.add("hidden");
    els.appContainer.classList.remove("hidden");
    
    // Trigger UI refresh if data is loaded
    if (state.loaded) {
      refreshAppUI();
    }
  } else {
    els.loginScreen.classList.remove("hidden");
    els.appContainer.classList.add("hidden");
  }
  if (window.lucide) lucide.createIcons();
}

function setupAuthListeners() {
  // Clear login error when typing starts
  els.loginWorkerId.addEventListener("input", () => {
    els.loginErrorMsg.classList.add("hidden");
  });
  els.loginPassword.addEventListener("input", () => {
    els.loginErrorMsg.classList.add("hidden");
  });

  // Password Visibility Toggle
  els.btnTogglePassword.addEventListener("click", () => {
    const type = els.loginPassword.getAttribute("type") === "password" ? "text" : "password";
    els.loginPassword.setAttribute("type", type);
    const icon = els.btnTogglePassword.querySelector("i");
    if (icon) {
      if (type === "text") {
        icon.setAttribute("data-lucide", "eye-off");
      } else {
        icon.setAttribute("data-lucide", "eye");
      }
      if (window.lucide) lucide.createIcons();
    }
  });

  // Login Submit Event
  els.loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const workerId = els.loginWorkerId.value.trim();
    const password = els.loginPassword.value;

    els.loginErrorMsg.classList.add("hidden");
    els.loginSpinner.classList.remove("hidden");
    els.btnLoginSubmit.disabled = true;

    // Simulate authentication lag
    setTimeout(() => {
      els.loginSpinner.classList.add("hidden");
      els.btnLoginSubmit.disabled = false;

      const worker = WORKERS.find(
        w => w.id.toUpperCase() === workerId.toUpperCase() && w.password === password
      );

      if (worker) {
        state.currentWorker = worker;
        if (document.getElementById("login-remember").checked) {
          localStorage.setItem("jk_current_worker", JSON.stringify(worker));
        } else {
          localStorage.removeItem("jk_current_worker");
        }
        
        validateWorkerSession();

        if (window.confetti) {
          confetti({
            particleCount: 150,
            spread: 80,
            origin: { y: 0.6 }
          });
        }

        els.loginWorkerId.value = "";
        els.loginPassword.value = "";
      } else {
        els.loginErrorMsg.classList.remove("hidden");
        
        // Shake card feedback
        const card = document.querySelector(".login-card");
        card.classList.remove("shake");
        void card.offsetWidth; // Force layout recalculation
        card.classList.add("shake");
      }
    }, 600);
  });

  // Logout Event
  els.btnLogout.addEventListener("click", () => {
    state.currentWorker = null;
    localStorage.removeItem("jk_current_worker");
    validateWorkerSession();
  });
}

/* ---------------- Boot ---------------- */

async function bootApp() {
  // Set up chatbot suggest queries
  setupAssistantSuggested();

  // Setup auth event listeners
  setupAuthListeners();

  // Load active session if saved
  const savedWorker = localStorage.getItem("jk_current_worker");
  if (savedWorker) {
    try {
      state.currentWorker = JSON.parse(savedWorker);
    } catch (e) {
      localStorage.removeItem("jk_current_worker");
    }
  }
  
  validateWorkerSession();
  
  // Load local storage / JSON data
  await initializeDatabase();
  
  // Initial message in Chatbot
  appendChatBubble("Welcome to JK Auto AI assistant! Type details above or ask database queries.", "bot");
}

bootApp();
