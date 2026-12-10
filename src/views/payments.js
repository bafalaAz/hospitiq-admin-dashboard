/* ==========================================================================
   Payment & Billing View — Revenue Spline, Department Donut & Receipts
   ========================================================================== */

import { renderDepartmentDonut, renderRevenueSpline } from '../charts.js';
import { DEPARTMENT_REVENUE, REVENUE_CLUSTERS, REVENUE_MONTHLY_TREND } from '../data.js';
import { icon, renderAvatar } from '../icons.js';
import { escapeHtml, formatMoney, store } from '../store.js';

export function renderPayments() {
  const s = store.state;
  const canApprove = store.hasPerm('managePayments');
  const totalWeekly = REVENUE_CLUSTERS.reduce((sum, c) => sum + c.total, 0);
  const completedSum = s.patients.filter((p) => p.status === 'Completed').reduce((a, p) => a + p.amount, 0);
  const pendingSum = s.patients.filter((p) => p.status !== 'Completed').reduce((a, p) => a + p.amount, 0);

  return `
    <div>
      <section class="phead">
        <div>
          <div class="phead__eyebrow">Hospital revenue analytics, insurance claims &amp; printable receipts</div>
          <h1 class="phead__title">Payments &amp; Revenue</h1>
        </div>
        <div class="phead__actions">
          ${!canApprove ? `<span class="status-badge status-badge--neutral">${icon('lock', 13)} Read-only audit view</span>` : ''}
          <button class="btn btn--primary btn--shine" id="pay-export-csv">${icon('download', 15)} Export Ledger CSV</button>
        </div>
      </section>

      <section class="kpi-row" style="margin-bottom:var(--gap)">
        <article class="kpi-card" style="--i:0;cursor:default">
          <span class="kpi-card__label">Weekly Revenue Clusters</span>
          <div class="kpi-card__value" style="font-size:28px">${formatMoney(totalWeekly)}</div>
          <span class="status-badge status-badge--good" style="width:fit-content">+16.4% vs last week</span>
        </article>
        <article class="kpi-card" style="--i:1;cursor:default">
          <span class="kpi-card__label">Settled Patient Receipts</span>
          <div class="kpi-card__value" style="font-size:28px">${formatMoney(completedSum)}</div>
          <span style="font-size:12px;color:var(--mute)">Verified &amp; PDF ready</span>
        </article>
        <article class="kpi-card" style="--i:2;cursor:default">
          <span class="kpi-card__label">In-Progress Claims</span>
          <div class="kpi-card__value" style="font-size:28px">${formatMoney(pendingSum)}</div>
          <span style="font-size:12px;color:var(--mute)">Awaiting discharge clearance</span>
        </article>
      </section>

      <section class="grid-sidebar" style="margin-bottom:var(--gap)">
        <article class="card" style="--d:110ms">
          <div class="card__head">
            <div>
              <h2 class="card__title">6-Month Revenue Trajectory</h2>
              <p class="card__sub">Gross clinical &amp; outpatient billing ($k)</p>
            </div>
            <span class="status-badge status-badge--accent">Dec Peak: $830k</span>
          </div>
          ${renderRevenueSpline(REVENUE_MONTHLY_TREND)}
        </article>

        <article class="card" style="--d:170ms">
          <div class="card__head">
            <h2 class="card__title">Department Breakdown</h2>
          </div>
          <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;justify-content:center">
            ${renderDepartmentDonut(DEPARTMENT_REVENUE, 176)}
            <div style="display:flex;flex-direction:column;gap:8px;flex:1;min-width:130px">
              ${DEPARTMENT_REVENUE.map(
                (d) => `
                <div style="display:flex;align-items:center;justify-content:space-between;font-size:12px">
                  <span style="display:inline-flex;align-items:center;gap:7px">
                    <span style="width:9px;height:9px;border-radius:3px;background:${d.color}"></span>
                    ${escapeHtml(d.name)}
                  </span>
                  <strong>${formatMoney(d.value)}</strong>
                </div>
              `
              ).join('')}
            </div>
          </div>
        </article>
      </section>

      <article class="card" style="--d:220ms">
        <div class="card__head">
          <h2 class="card__title">Patient Billing &amp; Receipts Ledger</h2>
          <span style="font-size:12px;color:var(--mute)">${s.patients.length} statements</span>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Statement</th>
                <th>Patient</th>
                <th>Department</th>
                <th>Insurance</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${s.patients
                .map(
                  (p, idx) => `
                <tr style="--i:${idx}">
                  <td style="font-weight:700;color:var(--accent-700)">${escapeHtml(p.id)}</td>
                  <td>
                    <div class="patient-cell">
                      ${renderAvatar(p.name, p.avatarSeed, 'avatar--sm')}
                      <div>
                        <div class="patient-cell__name">${escapeHtml(p.name)}</div>
                        <div class="patient-cell__handle">Staff: ${escapeHtml(p.assignee)}</div>
                      </div>
                    </div>
                  </td>
                  <td>${escapeHtml(p.department)}</td>
                  <td>${escapeHtml(p.insurance)}</td>
                  <td style="font-weight:800">${formatMoney(p.amount)}</td>
                  <td>
                    <span class="status-badge ${p.status === 'Completed' ? 'status-badge--good' : p.status === 'Pending' ? 'status-badge--warn' : 'status-badge--bad'}">
                      ${escapeHtml(p.status)}
                    </span>
                  </td>
                  <td>
                    <div style="display:flex;gap:6px;align-items:center">
                      <button class="receipt-btn" data-open-receipt="${p.id}">${icon('download', 12)} Receipt.pdf</button>
                      ${
                        canApprove && p.status !== 'Completed'
                          ? `<button class="btn btn--xs btn--ghost" data-mark-paid="${p.id}">Approve</button>`
                          : ''
                      }
                    </div>
                  </td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </article>
    </div>
  `;
}

export function bindPayments(root, ctx) {
  root.querySelector('#pay-export-csv')?.addEventListener('click', (e) => {
    store.exportPatientsCsv(store.state.patients);
    ctx.toast('Exported billing ledger to CSV', 'good');
    ctx.confetti(e.currentTarget);
  });

  root.querySelectorAll('[data-open-receipt]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.openModal('receipt', { id: btn.dataset.openReceipt }));
  });

  root.querySelectorAll('[data-mark-paid]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.updatePatientStatus(btn.dataset.markPaid, 'Completed');
      ctx.toast('Statement approved and settled', 'good');
      ctx.confetti(btn);
    });
  });
}
