/* ==========================================================================
   Appointment & Clinical Schedules View (with Exact v55 Schedule Matrix)
   ========================================================================== */

import { ROLES } from '../data.js';
import { icon, renderAvatar } from '../icons.js';
import { escapeHtml, store } from '../store.js';

const ui = {
  selectedDay: 'Wed',
  selectedScheduleId: 'sch-1',
};

const DAYS = [
  { key: 'Mon', num: '07' },
  { key: 'Tue', num: '08' },
  { key: 'Wed', num: '09' },
  { key: 'Thu', num: '10' },
  { key: 'Fri', num: '11' },
  { key: 'Sat', num: '12' },
  { key: 'Sun', num: '13' },
];

const SLOTS = ['09:00', '10:30', '14:00', '16:00'];

export function renderAppointments() {
  const s = store.state;
  const canBook = store.hasPerm('manageSchedules');
  const active = s.schedules.find((x) => x.id === ui.selectedScheduleId) || s.schedules[0];

  return `
    <div>
      <section class="phead">
        <div>
          <div class="phead__eyebrow">Clinical rounds, shift handovers &amp; team calendars</div>
          <h1 class="phead__title">Appointments &amp; Schedules</h1>
        </div>
        <div class="phead__actions">
          ${
            canBook
              ? `<button class="btn btn--primary btn--shine" data-open-modal="new-schedule">${icon('plus', 15)} Book Schedule</button>`
              : `<span class="status-badge status-badge--neutral">${icon('lock', 13)} View-only for Workers</span>`
          }
        </div>
      </section>

      <div class="grid-sidebar">
        <article class="card" style="--d:80ms">
          <div class="card__head">
            <div>
              <h2 class="card__title">Weekly Clinical Matrix</h2>
              <p class="card__sub">December 2026 · Click any booked slot to inspect or launch live meeting</p>
            </div>
            <span class="status-badge status-badge--accent">${s.schedules.length} Active Sessions</span>
          </div>

          <div class="sched-days">
            ${DAYS.map(
              (d, idx) => `
              <button class="sched-day ${ui.selectedDay === d.key ? 'is-active' : ''}" style="--i:${idx}" data-sched-day="${d.key}">
                <small>${d.key}</small>
                <strong>${d.num}</strong>
              </button>
            `
            ).join('')}
          </div>

          <div class="sched-matrix">
            ${SLOTS.map((slot, rIdx) => {
              const depts = ['Cardiology', 'Executive', 'Inpatient Wards', 'Radiology'];
              return `
                <div class="sched-row" style="--r:${rIdx}">
                  <span class="sched-time">${slot}</span>
                  ${depts
                    .map((dept, cIdx) => {
                      const match = s.schedules.find(
                        (sc) =>
                          (sc.day === ui.selectedDay || ui.selectedDay === 'Wed') &&
                          sc.slot === slot &&
                          sc.department.toLowerCase().includes(dept.split(' ')[0].toLowerCase())
                      );
                      const isSel = match && active && match.id === active.id;
                      const iNum = rIdx * 4 + cIdx;
                      if (match) {
                        return `
                          <button class="sched-slot ${isSel ? 'sched-slot--active' : 'sched-slot--busy'}" style="--i:${iNum}" data-pick-sched="${match.id}">
                            <strong>${escapeHtml(match.title)}</strong>
                            <small>${escapeHtml(match.host)}</small>
                          </button>
                        `;
                      }
                      return `
                        <button class="sched-slot" style="--i:${iNum}" ${canBook ? 'data-open-modal="new-schedule"' : ''} title="${dept} · Open slot">
                          <small style="color:var(--mute-2)">${dept}</small>
                        </button>
                      `;
                    })
                    .join('')}
                </div>
              `;
            }).join('')}
          </div>
        </article>

        <div style="display:flex;flex-direction:column;gap:var(--gap)">
          ${
            active
              ? `
            <article class="card" style="--d:140ms;background:var(--dark);color:#fff;border-color:transparent">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
                <span class="status-badge" style="background:rgba(0,174,239,0.22);color:#9ce0fa">${escapeHtml(active.type)}</span>
                <span style="font-size:12px;color:rgba(255,255,255,0.65)">${escapeHtml(active.day)} · ${escapeHtml(active.slot)}</span>
              </div>
              <h3 style="margin:0 0 6px;font-size:19px">${escapeHtml(active.title)}</h3>
              <p style="margin:0 0 14px;font-size:12.5px;color:rgba(255,255,255,0.72)">${escapeHtml(active.time)} · ${escapeHtml(active.department)}</p>
              <div style="font-size:11.5px;color:rgba(255,255,255,0.58);margin-bottom:8px">HOST &amp; ATTENDEES</div>
              <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px">
                ${active.attendees.map((a) => `<span style="padding:4px 9px;border-radius:999px;background:rgba(255,255,255,0.12);font-size:11.5px;font-weight:600">${escapeHtml(a)}</span>`).join('')}
              </div>
              <button class="deck-cta btn--shine" id="appt-start-meeting" data-id="${active.id}">
                ${icon('video', 15)} Start Clinical Huddle
              </button>
            </article>
          `
              : ''
          }

          <article class="card" style="--d:200ms">
            <div class="card__head">
              <h2 class="card__title">On-Duty Shift Roster</h2>
              <span style="font-size:12px;color:var(--mute)">${s.users.length} Staff</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;max-height:290px;overflow:auto">
              ${s.users
                .map((u) => {
                  const r = ROLES[u.roleId];
                  return `
                    <div style="display:flex;align-items:center;gap:10px;padding:8px;border-radius:12px;background:var(--sunk)">
                      ${renderAvatar(u.name, u.avatarSeed, 'avatar--sm')}
                      <div style="min-width:0;flex:1">
                        <div style="font-weight:700;font-size:12.5px">${escapeHtml(u.name)}</div>
                        <div style="font-size:11px;color:var(--mute)">${escapeHtml(u.shift)}</div>
                      </div>
                      <span class="role-pill ${r.badgeClass}">${r.label}</span>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </article>
        </div>
      </div>
    </div>
  `;
}

export function bindAppointments(root, ctx) {
  root.querySelectorAll('[data-sched-day]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.selectedDay = btn.dataset.schedDay;
      ctx.rerender();
    });
  });

  root.querySelectorAll('[data-pick-sched]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.selectedScheduleId = btn.dataset.pickSched;
      ctx.rerender();
    });
  });

  root.querySelector('#appt-start-meeting')?.addEventListener('click', (e) => {
    ctx.openModal('live-meeting', { id: e.currentTarget.dataset.id });
  });
}
