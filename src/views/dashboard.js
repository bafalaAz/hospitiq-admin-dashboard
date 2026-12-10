/* ==========================================================================
   HospitIQ Main Dashboard View — Faithful Dribbble Bento + v55 Choreography
   ========================================================================== */

import { formatAiHtml, generateAiResponse } from '../ai.js';
import {
  renderAppointmentStripSvg,
  renderDoctorMatrixSvg,
  renderPatientStatsChart,
  renderPatientTicksSvg,
  renderTotalRevenueChart,
} from '../charts.js';
import { PATIENT_STATS_DATASETS, REVENUE_CLUSTERS } from '../data.js';
import { brandMark, icon, renderAiOrb, renderAvatar } from '../icons.js';
import { escapeHtml, store } from '../store.js';

const ui = {
  timeframe: 'week',
  activeBarIdx: 2, // 'Mar' highlighted by default like Dribbble shot
  activeReportIdx: 0,
  deckIdx: 0,
  showFilters: false,
  filterDept: 'all',
  filterStatus: 'all',
  filterStaff: 'all',
  hiddenSeries: { income: false, expense: false, other: false },
  lastAiReply: '',
  aiDraft: '',
};

function getTimeGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 18) return 'Good Afternoon';
  return 'Good Evening';
}

function renderSegmentedStatus(status) {
  const isDone = status === 'Completed';
  const isPending = status === 'Pending';
  const filled = isDone ? 7 : isPending ? 3 : 4;
  const cls = isDone ? 'is-cyan' : isPending ? 'is-amber' : 'is-red';
  const ticks = Array.from({ length: 8 }, (_, i) => `<span class="seg-status__tick ${i < filled ? cls : ''}"></span>`).join('');
  return `
    <span class="seg-status">
      <span class="seg-status__bars" aria-hidden="true">${ticks}</span>
      <span class="seg-status__text">${escapeHtml(status)}</span>
    </span>
  `;
}

export function resetDashboardTransientUi() {
  ui.lastAiReply = '';
  ui.aiDraft = '';
  ui.showFilters = false;
  ui.filterDept = 'all';
  ui.filterStatus = 'all';
  ui.filterStaff = 'all';
  ui.deckIdx = 0;
}

export function renderDashboard() {
  const s = store.state;
  const user = store.currentUser;
  const role = store.getRole(user);
  const firstName = (user?.name || 'Admin').split(' ')[0];

  const totalPatients = s.kpiBase.patients + s.patients.length;
  const totalDoctors = s.kpiBase.doctors + s.users.length;
  const totalAppointments = s.kpiBase.appointments + s.schedules.length;

  const filteredPatients = s.patients.filter((p) => {
    if (ui.filterDept !== 'all' && p.ward !== ui.filterDept) return false;
    if (ui.filterStatus !== 'all' && p.status !== ui.filterStatus) return false;
    if (ui.filterStaff !== 'all' && p.assignee !== ui.filterStaff) return false;
    return true;
  });

  const displayPatients = filteredPatients.slice(0, ui.showFilters ? 6 : 3);
  const activeReports = s.reports.slice(0, 3);
  if (ui.activeReportIdx >= activeReports.length) ui.activeReportIdx = 0;

  const schedules = s.schedules.length ? s.schedules : [{ id: 'none', title: 'No Active Schedules', time: 'Book a slot', host: user?.name || 'Team', department: 'General' }];
  const safeDeckIdx = ui.deckIdx % schedules.length;
  const activeSchedule = schedules[safeDeckIdx];

  const statsData = PATIENT_STATS_DATASETS[ui.timeframe] || PATIENT_STATS_DATASETS.week;
  const departments = [...new Set(s.patients.map((p) => p.ward))];

  return `
    <div class="view-dashboard">
      <!-- Greeting & Actions Header (Matches Dribbble Shot) -->
      <section class="phead">
        <div>
          <div class="phead__eyebrow">
            <span>${escapeHtml(role.eyebrow)}</span>
            <span class="role-pill ${role.badgeClass}">${role.label}</span>
          </div>
          <h1 class="phead__title">Welcome Back, ${escapeHtml(user?.name || 'Admin')} 👋</h1>
        </div>

        <div class="phead__actions">
          <button class="btn btn--white ${ui.showFilters ? 'is-active' : ''}" id="btn-toggle-filters">
            ${icon('filter', 15)}
            <span>Filters${ui.filterDept !== 'all' || ui.filterStatus !== 'all' || ui.filterStaff !== 'all' ? ' •' : ''}</span>
          </button>
          <button class="btn btn--primary btn--shine" id="btn-export-csv">
            ${icon('download', 15)}
            <span>Export CSV</span>
          </button>
        </div>
      </section>

      ${
        ui.showFilters
          ? `
          <section class="filter-strip">
            <span style="font-size:12px;font-weight:700;color:var(--mute)">FILTER OPERATIONS:</span>
            <select id="flt-dept" aria-label="Filter by department">
              <option value="all">All Departments</option>
              ${departments.map((d) => `<option value="${escapeHtml(d)}" ${ui.filterDept === d ? 'selected' : ''}>${escapeHtml(d)}</option>`).join('')}
            </select>
            <select id="flt-status" aria-label="Filter by status">
              <option value="all">All Statuses</option>
              <option value="Completed" ${ui.filterStatus === 'Completed' ? 'selected' : ''}>Completed</option>
              <option value="In Progress" ${ui.filterStatus === 'In Progress' ? 'selected' : ''}>In Progress</option>
              <option value="Pending" ${ui.filterStatus === 'Pending' ? 'selected' : ''}>Pending</option>
            </select>
            <select id="flt-staff" aria-label="Filter by assigned team member">
              <option value="all">All Staff (${s.users.length})</option>
              ${s.users.map((u) => `<option value="${escapeHtml(u.name)}" ${ui.filterStaff === u.name ? 'selected' : ''}>${escapeHtml(u.name)}</option>`).join('')}
            </select>
            <button class="btn btn--xs btn--ghost" id="flt-clear">Reset</button>
            ${
              store.hasPerm('managePatients')
                ? `<button class="btn btn--xs btn--primary" style="margin-left:auto" data-open-modal="admit-patient">${icon('plus', 13)} Admit Patient</button>`
                : ''
            }
          </section>
        `
          : ''
      }

      <!-- Main Asymmetric Bento Grid -->
      <div class="bento-main">
        <!-- LEFT AREA (3 Rows) -->
        <div class="bento-left">
          <!-- Row 1: 3 KPI Cards -->
          <section class="kpi-row">
            <article class="kpi-card" style="--i:0" data-kpi-nav="room" title="View active patient rooms">
              <div class="kpi-card__top">
                <span class="kpi-card__label">Total Patient</span>
                <span class="icon-btn icon-btn--sm icon-btn--arrow">${icon('arrowUpRight', 14)}</span>
              </div>
              <div class="kpi-card__body">
                <span class="kpi-card__value" data-countup="${totalPatients}" data-count-idx="0">${totalPatients}</span>
                <div class="kpi-card__viz">${renderPatientTicksSvg(17, 26)}</div>
              </div>
            </article>

            <article class="kpi-card" style="--i:1" data-kpi-nav="settings" title="View clinical staff & team roster">
              <div class="kpi-card__top">
                <span class="kpi-card__label">Total Doctor</span>
                <span class="icon-btn icon-btn--sm icon-btn--arrow">${icon('arrowUpRight', 14)}</span>
              </div>
              <div class="kpi-card__body">
                <span class="kpi-card__value" data-countup="${totalDoctors}" data-count-idx="1">${totalDoctors}</span>
                <div class="kpi-card__viz">${renderDoctorMatrixSvg()}</div>
              </div>
            </article>

            <article class="kpi-card" style="--i:2" data-kpi-nav="appointment" title="Open clinical schedules & appointments">
              <div class="kpi-card__top">
                <span class="kpi-card__label">Book Appointment</span>
                <span class="icon-btn icon-btn--sm icon-btn--arrow">${icon('arrowUpRight', 14)}</span>
              </div>
              <div class="kpi-card__body">
                <span class="kpi-card__value" data-countup="${totalAppointments}" data-count-idx="2">${totalAppointments}</span>
                <div class="kpi-card__viz">${renderAppointmentStripSvg()}</div>
              </div>
            </article>
          </section>

          <!-- Row 2: Patient Statistics + Total Revenue -->
          <section class="analytics-row">
            <article class="card" style="--d:110ms">
              <div class="card__head">
                <h2 class="card__title">Patient Statistics</h2>
                <select class="select-pill" id="pstat-timeframe" aria-label="Patient statistics timeframe">
                  <option value="week" ${ui.timeframe === 'week' ? 'selected' : ''}>This Week</option>
                  <option value="month" ${ui.timeframe === 'month' ? 'selected' : ''}>This Month</option>
                  <option value="quarter" ${ui.timeframe === 'quarter' ? 'selected' : ''}>This Quarter</option>
                </select>
              </div>
              ${renderPatientStatsChart(statsData, ui.activeBarIdx)}
            </article>

            <article class="card" style="--d:170ms">
              <div class="card__head">
                <h2 class="card__title">Total Revenue</h2>
                <button class="icon-btn icon-btn--sm icon-btn--arrow" data-nav="${role.tabs.includes('payment') ? 'payment' : 'assistant'}" title="Inspect financial breakdown">
                  ${icon('arrowUpRight', 14)}
                </button>
              </div>
              <div class="rev-legend">
                <button class="rev-legend__btn ${ui.hiddenSeries.income ? 'is-off' : ''}" data-rev-toggle="income">
                  <span class="rev-legend__swatch" style="background:var(--accent-deep)"></span>Income
                </button>
                <button class="rev-legend__btn ${ui.hiddenSeries.expense ? 'is-off' : ''}" data-rev-toggle="expense">
                  <span class="rev-legend__swatch" style="background:var(--accent-sky)"></span>Expense
                </button>
                <button class="rev-legend__btn ${ui.hiddenSeries.other ? 'is-off' : ''}" data-rev-toggle="other">
                  <span class="rev-legend__swatch" style="background:var(--accent-ice)"></span>Other
                </button>
              </div>
              ${renderTotalRevenueChart(REVENUE_CLUSTERS, ui.hiddenSeries)}
            </article>
          </section>

          <!-- Row 3: Recent Patients + Reports -->
          <section class="ops-row">
            <article class="card" style="--d:230ms">
              <div class="card__head">
                <div>
                  <h2 class="card__title">Recent Patients</h2>
                </div>
                <div style="display:flex;align-items:center;gap:6px">
                  ${
                    store.hasPerm('managePatients')
                      ? `<button class="icon-btn icon-btn--sm" data-open-modal="admit-patient" title="Admit patient">${icon('plus', 15)}</button>`
                      : ''
                  }
                  <button class="icon-btn icon-btn--sm" id="btn-patients-toggle-all" title="Toggle all patient rows">${icon('moreVertical', 15)}</button>
                </div>
              </div>
              <div class="table-wrap">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>No</th>
                      <th>Name</th>
                      <th>Department</th>
                      <th>Status</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${
                      displayPatients.length
                        ? displayPatients
                            .map(
                              (p, idx) => `
                          <tr style="--i:${idx};cursor:pointer" data-open-patient="${p.id}">
                            <td style="color:var(--mute);font-weight:600">${escapeHtml(p.date)}</td>
                            <td>
                              <div class="patient-cell">
                                ${renderAvatar(p.name, p.avatarSeed, 'avatar--sm')}
                                <div>
                                  <div class="patient-cell__name">${escapeHtml(p.name)}</div>
                                  <div class="patient-cell__handle">${escapeHtml(p.assignee)}</div>
                                </div>
                              </div>
                            </td>
                            <td style="color:var(--ink-2);font-weight:500">${escapeHtml(p.department)}</td>
                            <td>${renderSegmentedStatus(p.status)}</td>
                            <td>
                              <button class="receipt-btn" data-open-receipt="${p.id}" title="Open printable receipt">
                                ${icon('download', 12)}
                                <span>Receipt.pdf</span>
                              </button>
                            </td>
                          </tr>
                        `
                            )
                            .join('')
                        : `<tr><td colspan="5" style="text-align:center;color:var(--mute);padding:24px">No patients match the selected filters.</td></tr>`
                    }
                  </tbody>
                </table>
              </div>
            </article>

            <article class="card" style="--d:290ms">
              <div class="card__head">
                <h2 class="card__title">Reports</h2>
                <button class="icon-btn icon-btn--sm" data-open-modal="new-report" title="Log new operational alert">${icon('plus', 15)}</button>
              </div>
              <div class="reports-list">
                ${activeReports
                  .map(
                    (rep, idx) => `
                  <div class="report-row ${idx === ui.activeReportIdx ? 'is-active' : ''}" style="--i:${idx}" data-select-report="${idx}">
                    <span class="report-row__num">${idx + 1}</span>
                    <span class="report-row__icon">${icon('folder', 15)}</span>
                    <div class="report-row__text">
                      <div class="report-row__title">${escapeHtml(rep.title)}</div>
                      <div class="report-row__meta">${escapeHtml(rep.assignee)} · ${escapeHtml(rep.time)}</div>
                    </div>
                    <button class="report-row__more" data-open-report="${rep.id}" title="Inspect or resolve alert" aria-label="Inspect ${escapeHtml(rep.title)}">
                      ${icon('moreVertical', 15)}
                    </button>
                  </div>
                `
                  )
                  .join('')}
              </div>
            </article>
          </section>
        </div>

        <!-- RIGHT PANEL (Doctor Schedules Deck + HospitIQ AI Assistant) -->
        <aside class="bento-right">
          <!-- Doctor Schedules Stacked Deck -->
          <article class="card" style="--d:140ms">
            <div class="card__head" style="margin-bottom:8px">
              <h2 class="card__title">Doctor Schedules</h2>
              <button class="icon-btn icon-btn--sm icon-btn--arrow" data-nav="appointment" title="Open full clinical schedule">
                ${icon('arrowUpRight', 14)}
              </button>
            </div>

            <div class="schedule-deck">
              <div class="deck-back-1" aria-hidden="true"></div>
              <div class="deck-back-2" aria-hidden="true"></div>
              <div class="deck-front" id="schedule-deck-front">
                <div class="deck-front__top">
                  <h3 class="deck-front__title">${escapeHtml(activeSchedule.title)}</h3>
                  <button class="deck-front__more" id="btn-cycle-deck" title="Next scheduled meeting" aria-label="Next meeting">
                    ${icon('moreHorizontal', 16)}
                  </button>
                </div>
                <div class="deck-front__time">Time: ${escapeHtml(activeSchedule.time)}</div>
                <div class="deck-front__lead">
                  <span>Lead: ${escapeHtml(activeSchedule.host)}</span>
                  <span>${escapeHtml(activeSchedule.day)}</span>
                </div>
                <button class="deck-cta btn--shine" id="btn-start-meeting" data-meeting-id="${activeSchedule.id}">
                  ${icon('video', 15)}
                  <span>Start Meeting</span>
                </button>
              </div>
            </div>

            <div class="deck-dots" aria-label="Schedule carousel">
              ${schedules
                .map(
                  (sc, idx) =>
                    `<button class="deck-dot ${idx === safeDeckIdx ? 'is-active' : ''}" data-deck-idx="${idx}" aria-label="Show ${escapeHtml(sc.title)}"></button>`
                )
                .join('')}
            </div>
          </article>

          <!-- HospitIQ AI Assistant Card -->
          <article class="card ai-card" style="--d:220ms">
            <div class="ai-card__header">
              <button class="ai-model-pill" id="btn-cycle-aimode" title="Switch HospitIQ AI specialist mode">
                <span class="brand__mark" style="width:20px;height:20px">${brandMark(12)}</span>
                <span>${escapeHtml(s.settings.aiMode)}</span>
                ${icon('chevronDown', 13)}
              </button>
              <button class="icon-btn icon-btn--sm icon-btn--arrow" data-nav="assistant" title="Open full AI Assistant">
                ${icon('arrowUpRight', 14)}
              </button>
            </div>

            <div class="ai-center">
              <div class="ai-orb-wrap">${renderAiOrb(56)}</div>
              <h3 class="ai-greeting">
                ${getTimeGreeting()}, ${escapeHtml(firstName)}<br />
                How Can I <span class="accent-text">Assist You Today?</span>
              </h3>
            </div>

            ${
              ui.lastAiReply
                ? `<div class="ai-reply-bubble">
                    <button type="button" class="ai-reply-close" id="btn-clear-ai-reply" aria-label="Dismiss AI response">${icon('x', 12)}</button>
                    ${formatAiHtml(ui.lastAiReply)}
                  </div>`
                : ''
            }

            <form class="ai-prompt-box" id="dash-ai-form">
              <div class="ai-prompt-row">
                <span style="color:var(--accent);padding-top:3px">${icon('sparkle', 15)}</span>
                <textarea id="dash-ai-input" placeholder="Ask me anything about patients, beds, or your team..." rows="2">${escapeHtml(ui.aiDraft)}</textarea>
              </div>
              <div class="ai-prompt-foot">
                <div class="ai-chips">
                  <button type="button" class="ai-chip" data-ai-prompt="Run Resource Forecast">${icon('paperclip', 11)} Resource Forecast</button>
                  <button type="button" class="ai-chip" data-ai-prompt="Show Critical Patient Alerts">${icon('alert', 11)} Critical Alert</button>
                </div>
                <button type="submit" class="ai-send-btn" aria-label="Send to HospitIQ AI">
                  ${icon('send', 14)}
                </button>
              </div>
            </form>

            <div class="ai-quick-grid">
              <button class="ai-quick-card" style="--i:0" data-ai-prompt="AI Patient Forecast for this week">
                <span class="ai-quick-card__icon">${icon('activity', 14)}</span>
                <strong>AI Patient Forecast</strong>
                <span>Predicts weekly patient visits</span>
              </button>
              <button class="ai-quick-card" style="--i:1" data-ai-prompt="Analyze Bed Utilization and cleaning queue">
                <span class="ai-quick-card__icon">${icon('bed', 14)}</span>
                <strong>Bed Utilization</strong>
                <span>Suggests optimal bed scheduling</span>
              </button>
              <button class="ai-quick-card" style="--i:2" data-ai-prompt="Check Doctor and Staff Availability today">
                <span class="ai-quick-card__icon">${icon('stethoscope', 14)}</span>
                <strong>Doctor Availability</strong>
                <span>Suggests optimal shift coverage</span>
              </button>
            </div>
          </article>
        </aside>
      </div>
    </div>
  `;
}

export function bindDashboard(root, ctx) {
  // Exact Dashboard v55 staggered exponential ease-out KPI count-up on fresh visit
  if (ctx.freshVisit && !store.state.settings.reduceMotion) {
    root.querySelectorAll('[data-countup]').forEach((el) => {
      const target = Number(el.dataset.countup);
      const idx = Number(el.dataset.countIdx) || 0;
      const delay = 140 + idx * 80;
      const dur = 1100;
      el.textContent = '0';
      setTimeout(() => {
        const t0 = performance.now();
        const step = (now) => {
          const k = Math.min(1, (now - t0) / dur);
          const eased = k >= 1 ? 1 : 1 - Math.pow(2, -10 * k);
          el.textContent = Math.round(target * eased).toLocaleString();
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, delay);
    });
  }

  // Filters toggle & live filter bindings
  root.querySelector('#btn-toggle-filters')?.addEventListener('click', () => {
    ui.showFilters = !ui.showFilters;
    ctx.rerender();
  });

  root.querySelector('#btn-patients-toggle-all')?.addEventListener('click', () => {
    ui.showFilters = !ui.showFilters;
    ctx.rerender();
  });

  root.querySelector('#flt-dept')?.addEventListener('change', (e) => {
    ui.filterDept = e.target.value;
    ctx.rerender();
  });

  root.querySelector('#flt-status')?.addEventListener('change', (e) => {
    ui.filterStatus = e.target.value;
    ctx.rerender();
  });

  root.querySelector('#flt-staff')?.addEventListener('change', (e) => {
    ui.filterStaff = e.target.value;
    ctx.rerender();
  });

  root.querySelector('#flt-clear')?.addEventListener('click', () => {
    ui.filterDept = 'all';
    ui.filterStatus = 'all';
    ui.filterStaff = 'all';
    ctx.rerender();
  });

  // Export CSV button
  root.querySelector('#btn-export-csv')?.addEventListener('click', (e) => {
    const filtered = store.state.patients.filter((p) => {
      if (ui.filterDept !== 'all' && p.ward !== ui.filterDept) return false;
      if (ui.filterStatus !== 'all' && p.status !== ui.filterStatus) return false;
      if (ui.filterStaff !== 'all' && p.assignee !== ui.filterStaff) return false;
      return true;
    });
    store.exportPatientsCsv(filtered);
    ctx.toast(`Exported ${filtered.length} patient records to CSV`, 'good');
    ctx.confetti(e.currentTarget);
  });

  // KPI Card Clicks
  root.querySelectorAll('[data-kpi-nav]').forEach((card) => {
    card.addEventListener('click', () => ctx.navigate(card.dataset.kpiNav));
  });

  // Patient Statistics bar click (exact v55 in-place crossfade without re-growing!)
  root.querySelectorAll('[data-pstat-bar]').forEach((col) => {
    const activate = () => {
      ui.activeBarIdx = Number(col.dataset.pstatBar);
      root.querySelectorAll('[data-pstat-bar]').forEach((bar) => {
        bar.classList.toggle('is-active', Number(bar.dataset.pstatBar) === ui.activeBarIdx);
      });
    };
    col.addEventListener('click', activate);
    col.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });

  root.querySelector('#pstat-timeframe')?.addEventListener('change', (e) => {
    ui.timeframe = e.target.value;
    ctx.rerender({ animateCharts: true });
  });

  // Total Revenue legend toggle
  root.querySelectorAll('[data-rev-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.revToggle;
      ui.hiddenSeries[k] = !ui.hiddenSeries[k];
      ctx.rerender({ animateCharts: true });
    });
  });

  // Recent Patients row & receipt clicks
  root.querySelectorAll('[data-open-receipt]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      ctx.openModal('receipt', { id: btn.dataset.openReceipt });
    });
  });

  root.querySelectorAll('[data-open-patient]').forEach((row) => {
    row.addEventListener('click', () => ctx.openPatientDrawer(row.dataset.openPatient));
  });

  // Reports selection & drawer
  root.querySelectorAll('[data-select-report]').forEach((row) => {
    row.addEventListener('click', () => {
      ui.activeReportIdx = Number(row.dataset.selectReport);
      root.querySelectorAll('[data-select-report]').forEach((r) => {
        r.classList.toggle('is-active', Number(r.dataset.selectReport) === ui.activeReportIdx);
      });
    });
  });

  root.querySelectorAll('[data-open-report]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      ctx.openReportDrawer(btn.dataset.openReport);
    });
  });

  // Doctor Schedules Deck cycling & Start Meeting
  const cycleTo = (nextIdx) => {
    ui.deckIdx = nextIdx;
    ctx.rerender();
    const front = document.querySelector('#schedule-deck-front');
    if (front && !store.state.settings.reduceMotion) {
      front.classList.add('is-swapping');
      setTimeout(() => front.classList.remove('is-swapping'), 420);
    }
  };

  root.querySelector('#btn-cycle-deck')?.addEventListener('click', () => {
    cycleTo((ui.deckIdx + 1) % Math.max(1, store.state.schedules.length));
  });

  root.querySelectorAll('[data-deck-idx]').forEach((dot) => {
    dot.addEventListener('click', () => cycleTo(Number(dot.dataset.deckIdx)));
  });

  root.querySelector('#btn-start-meeting')?.addEventListener('click', (e) => {
    ctx.openModal('live-meeting', { id: e.currentTarget.dataset.meetingId });
  });

  // AI Mode Switcher & Prompt Runner
  root.querySelector('#btn-cycle-aimode')?.addEventListener('click', () => {
    const modes = ['HospitIQ Clinical', 'HospitIQ Ops', 'HospitIQ Staffing'];
    const next = modes[(modes.indexOf(store.state.settings.aiMode) + 1) % modes.length];
    store.updateSettings({ aiMode: next });
    ctx.toast(`AI Specialist switched to ${next}`);
  });

  const runPrompt = (text) => {
    const clean = String(text || '').trim();
    if (!clean) return;
    const reply = generateAiResponse(clean);
    ui.lastAiReply = reply;
    ui.aiDraft = '';
    store.pushAiExchange(clean, reply);
  };

  root.querySelector('#dash-ai-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = root.querySelector('#dash-ai-input');
    runPrompt(input?.value);
  });

  root.querySelector('#dash-ai-input')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      runPrompt(e.currentTarget.value);
    }
  });

  root.querySelector('#btn-clear-ai-reply')?.addEventListener('click', () => {
    ui.lastAiReply = '';
    ctx.rerender();
  });

  root.querySelectorAll('[data-ai-prompt]').forEach((btn) => {
    btn.addEventListener('click', () => runPrompt(btn.dataset.aiPrompt));
  });
}
