/* ==========================================================================
   Room & Bed Utilization View — Live Suite Control & Semi-Circular Gauge
   ========================================================================== */

import { renderOccupancyGauge } from '../charts.js';
import { icon } from '../icons.js';
import { escapeHtml, store } from '../store.js';

const ui = {
  filterStatus: 'all',
};

export function renderRooms() {
  const s = store.state;
  const user = store.currentUser;
  const canManageAll = store.hasPerm('manageRooms');

  const occupied = s.rooms.filter((r) => r.status === 'Occupied').length;
  const available = s.rooms.filter((r) => r.status === 'Available').length;
  const cleaning = s.rooms.filter((r) => r.status === 'Cleaning Needed' || r.status === 'Restock Alert').length;
  const occPct = Math.round((occupied / Math.max(1, s.rooms.length)) * 100);

  const visible = s.rooms.filter((r) => (ui.filterStatus === 'all' ? true : r.status === ui.filterStatus));

  const statusTone = (st) => {
    if (st === 'Available') return 'status-badge--good';
    if (st === 'Occupied') return 'status-badge--accent';
    if (st === 'Cleaning Needed' || st === 'Restock Alert') return 'status-badge--bad';
    return 'status-badge--warn';
  };

  return `
    <div>
      <section class="phead">
        <div>
          <div class="phead__eyebrow">Live ward capacity, sterile turnaround &amp; room assignments</div>
          <h1 class="phead__title">Rooms &amp; Bed Utilization</h1>
        </div>
        <div class="phead__actions">
          <div class="segmented">
            ${['all', 'Available', 'Occupied', 'Cleaning Needed', 'Maintenance']
              .map(
                (st) => `
              <button class="segmented__btn ${ui.filterStatus === st ? 'is-active' : ''}" data-room-filter="${st}">
                ${st === 'all' ? 'All Suites' : st}
              </button>
            `
              )
              .join('')}
          </div>
        </div>
      </section>

      <!-- Top Summary + v55 Semi-Circular Gauge -->
      <section class="grid-3" style="margin-bottom:var(--gap)">
        <article class="card" style="--d:70ms;display:flex;align-items:center;justify-content:space-between;gap:14px">
          <div>
            <div style="font-size:12.5px;color:var(--mute);font-weight:600">Live Occupancy Rate</div>
            <div style="font-size:32px;font-weight:800;margin:4px 0">${occPct}%</div>
            <div style="font-size:12px;color:var(--ink-2)">${occupied} occupied · ${available} ready</div>
          </div>
          ${renderOccupancyGauge(occPct)}
        </article>

        <article class="card" style="--d:130ms;display:flex;flex-direction:column;justify-content:center;gap:8px">
          <div style="font-size:12.5px;color:var(--mute);font-weight:600">Turnaround &amp; Cleaning Queue</div>
          <div style="font-size:32px;font-weight:800;color:var(--bad)">${cleaning}</div>
          <div style="font-size:12px;color:var(--ink-2)">Lead: <strong>Millagros Correa</strong> · Sterile Ops: <strong>Hassami Baga</strong></div>
        </article>

        <article class="card" style="--d:190ms;display:flex;flex-direction:column;justify-content:center;gap:8px">
          <div style="font-size:12.5px;color:var(--mute);font-weight:600">Ready For Immediate Intake</div>
          <div style="font-size:32px;font-weight:800;color:var(--good)">${available}</div>
          <div style="font-size:12px;color:var(--ink-2)">Verified clean &amp; telemetry checked</div>
        </article>
      </section>

      <!-- Room Cards Grid -->
      <section class="grid-4">
        ${visible
          .map((rm, idx) => {
            const canEditThis = canManageAll || rm.assignee === user?.name;
            return `
              <article class="room-card" style="--i:${idx}">
                <div class="room-card__top">
                  <span class="room-card__code">${escapeHtml(rm.code)}</span>
                  <span class="status-badge ${statusTone(rm.status)}">${escapeHtml(rm.status)}</span>
                </div>
                <div style="font-size:12px;color:var(--mute)">${escapeHtml(rm.wing)} · Beds ${escapeHtml(rm.beds)}</div>
                <div style="font-size:12.5px;font-weight:600;color:var(--ink)">${escapeHtml(rm.patient)}</div>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${rm.occupancy}%"></div>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--mute)">
                  <span>${escapeHtml(rm.equipment)}</span>
                  <strong style="color:var(--ink-2)">${escapeHtml(rm.assignee)}</strong>
                </div>
                <div style="display:flex;gap:6px;margin-top:4px">
                  <select class="select-pill" style="flex:1;height:30px;font-size:11.5px" data-room-status="${rm.id}" ${canEditThis ? '' : 'disabled'}>
                    ${['Available', 'Occupied', 'Cleaning Needed', 'Restock Alert', 'Maintenance']
                      .map((st) => `<option value="${st}" ${rm.status === st ? 'selected' : ''}>${st}</option>`)
                      .join('')}
                  </select>
                </div>
              </article>
            `;
          })
          .join('')}
      </section>
    </div>
  `;
}

export function bindRooms(root, ctx) {
  root.querySelectorAll('[data-room-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.filterStatus = btn.dataset.roomFilter;
      ctx.rerender();
    });
  });

  root.querySelectorAll('[data-room-status]').forEach((sel) => {
    sel.addEventListener('change', (e) => {
      const id = sel.dataset.roomStatus;
      const next = e.target.value;
      const rm = store.updateRoomStatus(id, next);
      ctx.toast(`${rm.code} marked ${next}`, 'good');
      if (next === 'Available') ctx.confetti(sel);
    });
  });
}
