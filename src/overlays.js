/* ==========================================================================
   HospitIQ Overlays — Command Palette (⌘K), Modals, Slide-In Drawers,
   Topbar Popovers, Printable Receipt.pdf, Toasts & v55 Confetti Burst
   ========================================================================== */

import { ROLES } from './data.js';
import { icon, renderAvatar } from './icons.js';
import { escapeHtml, formatMoney, store } from './store.js';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'home' },
  { id: 'appointment', label: 'Appointment', icon: 'calendar' },
  { id: 'inbox', label: 'My Inbox', icon: 'inbox' },
  { id: 'room', label: 'Room', icon: 'bed' },
  { id: 'payment', label: 'Payment', icon: 'creditCard' },
  { id: 'assistant', label: 'AI Assistant', icon: 'sparkle' },
];

/* ---- Toast Notifications ---- */
export function showToast(message, tone = 'info') {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast';
  const ic = tone === 'good' ? 'checkCircle' : tone === 'warn' ? 'alert' : 'sparkle';
  el.innerHTML = `<span style="color:var(--accent-sky);display:grid">${icon(ic, 16)}</span><span>${escapeHtml(message)}</span>`;
  root.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(10px) scale(0.95)';
    el.style.transition = 'opacity 220ms ease, transform 220ms ease';
    setTimeout(() => el.remove(), 240);
  }, 3100);
}

/* ---- Exact Dashboard v55 Confetti Burst ---- */
export function launchConfetti(originEl = null) {
  if (store.state.settings.reduceMotion) return;
  const root = document.getElementById('confetti-root');
  if (!root) return;
  const rect = originEl?.getBoundingClientRect?.();
  const cx = rect ? rect.left + rect.width / 2 : window.innerWidth * 0.5;
  const cy = rect ? rect.top + rect.height / 2 : window.innerHeight * 0.35;
  const colors = ['#00AEEF', '#29BDF0', '#0A0B0E', '#10B981', '#6366F1', '#F59E0B'];

  for (let i = 0; i < 24; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.35;
    const dist = 65 + Math.random() * 115;
    piece.style.left = `${cx}px`;
    piece.style.top = `${cy}px`;
    piece.style.background = colors[i % colors.length];
    piece.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    piece.style.setProperty('--dy', `${Math.sin(angle) * dist - 30}px`);
    piece.style.setProperty('--dr', `${(Math.random() - 0.5) * 520}deg`);
    root.appendChild(piece);
    setTimeout(() => piece.remove(), 1450);
  }
}

/* ---- Topbar Popovers (Notifications, Quick Preferences, Account & Switcher) ---- */
export function renderPopover(type, anchorRect, ctx) {
  const root = document.getElementById('popover-root');
  if (!root) return;
  if (!type || !anchorRect) {
    root.innerHTML = '';
    return;
  }

  const s = store.state;
  const user = store.currentUser;
  const role = store.getRole(user);
  const top = Math.min(window.innerHeight - 360, anchorRect.bottom + 10);
  const right = Math.max(14, window.innerWidth - anchorRect.right);

  let inner = '';

  if (type === 'notifications') {
    inner = `
      <div class="popover__head">
        <strong>Hospital Alerts</strong>
        <button class="btn btn--xs btn--ghost" id="pop-mark-read">Mark all read</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;max-height:280px;overflow:auto">
        ${s.notifications
          .map(
            (n) => `
          <button class="popover__menu-item" data-pop-nav="${n.route}" style="flex-direction:column;align-items:flex-start;gap:2px;background:${n.unread ? 'var(--accent-50)' : 'transparent'}">
            <span style="font-size:12.5px;font-weight:700">${escapeHtml(n.title)}</span>
            <span style="font-size:11px;color:var(--mute);font-weight:500">${escapeHtml(n.meta)}</span>
          </button>
        `
          )
          .join('')}
      </div>
    `;
  } else if (type === 'preferences') {
    const accents = [
      { id: 'cyan', color: '#00AEEF', label: 'HospitIQ Cyan' },
      { id: 'teal', color: '#0D9488', label: 'Clinical Teal' },
      { id: 'blue', color: '#2563EB', label: 'Med Blue' },
      { id: 'indigo', color: '#6366F1', label: 'Indigo' },
      { id: 'coral', color: '#F1632D', label: 'v55 Coral' },
    ];
    inner = `
      <div class="popover__head">
        <strong>Quick Configuration</strong>
        <button class="btn btn--xs btn--ghost" data-pop-nav="settings">All Settings</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:12px">
        <div style="display:flex;align-items:center;justify-content:space-between">
          <div>
            <div style="font-weight:700;font-size:12.5px">Dark Mode</div>
            <div style="font-size:11px;color:var(--mute)">Low-glare clinical night theme</div>
          </div>
          <button class="switch ${s.settings.theme === 'dark' ? 'is-on' : ''}" id="pop-toggle-theme" aria-label="Toggle dark mode"></button>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between">
          <div>
            <div style="font-weight:700;font-size:12.5px">Compact Density</div>
            <div style="font-size:11px;color:var(--mute)">Fit more clinical rows per screen</div>
          </div>
          <button class="switch ${s.settings.density === 'compact' ? 'is-on' : ''}" id="pop-toggle-density" aria-label="Toggle compact density"></button>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between">
          <div>
            <div style="font-weight:700;font-size:12.5px">Calm / Reduce Motion</div>
            <div style="font-size:11px;color:var(--mute)">Disable spring & entrance transitions</div>
          </div>
          <button class="switch ${s.settings.reduceMotion ? 'is-on' : ''}" id="pop-toggle-motion" aria-label="Toggle reduced motion"></button>
        </div>

        <div>
          <div style="font-weight:700;font-size:12px;margin-bottom:8px">Accent Theme</div>
          <div class="swatches">
            ${accents
              .map(
                (a) =>
                  `<button class="swatch ${s.settings.accent === a.id ? 'is-active' : ''}" data-pop-accent="${a.id}" style="background:${a.color}" title="${a.label}" aria-label="${a.label}"></button>`
              )
              .join('')}
          </div>
        </div>
      </div>
    `;
  } else if (type === 'account') {
    inner = `
      <div style="display:flex;align-items:center;gap:10px;padding-bottom:12px;margin-bottom:8px;border-bottom:1px solid var(--line)">
        ${renderAvatar(user.name, user.avatarSeed)}
        <div style="min-width:0;flex:1">
          <div style="font-weight:800;font-size:13.5px;display:flex;align-items:center;gap:6px;flex-wrap:wrap">
            <span>${escapeHtml(user.name)}</span>
            <span class="role-pill ${role.badgeClass}">${role.label}</span>
          </div>
          <div style="font-size:11.2px;color:var(--mute);overflow:hidden;text-overflow:ellipsis">@${escapeHtml(user.username)} · ${escapeHtml(user.department)}</div>
        </div>
      </div>
      <div style="font-size:11px;color:var(--mute);padding:0 6px 10px;line-height:1.45">${escapeHtml(role.summary)}</div>
      <button class="popover__menu-item" data-pop-nav="settings">
        <span>${icon('settings', 15)} Account &amp; Team Settings</span>
        ${icon('chevronRight', 14)}
      </button>
      ${
        store.hasPerm('manageUsers')
          ? `<button class="popover__menu-item" id="pop-add-user">
              <span>${icon('userPlus', 15)} Provision Staff Account</span>
              ${icon('chevronRight', 14)}
            </button>`
          : ''
      }
      <button class="popover__menu-item" id="pop-signout" style="color:var(--bad);margin-top:4px">
        <span>${icon('logout', 15)} Sign Out / Switch Account</span>
      </button>
    `;
  }

  root.innerHTML = `<div class="popover" style="top:${top}px;right:${right}px">${inner}</div>`;

  root.querySelectorAll('[data-pop-nav]').forEach((el) => {
    el.addEventListener('click', () => {
      ctx.closePopover();
      ctx.navigate(el.dataset.popNav);
    });
  });

  root.querySelector('#pop-mark-read')?.addEventListener('click', () => {
    store.markNotificationsRead();
    ctx.toast('All notifications marked read', 'good');
    ctx.closePopover();
  });

  root.querySelector('#pop-toggle-theme')?.addEventListener('click', () => {
    store.updateSettings({ theme: s.settings.theme === 'dark' ? 'light' : 'dark' });
    renderPopover('preferences', anchorRect, ctx);
  });

  root.querySelector('#pop-toggle-density')?.addEventListener('click', () => {
    store.updateSettings({ density: s.settings.density === 'compact' ? 'comfortable' : 'compact' });
    renderPopover('preferences', anchorRect, ctx);
  });

  root.querySelector('#pop-toggle-motion')?.addEventListener('click', () => {
    store.updateSettings({ reduceMotion: !s.settings.reduceMotion });
    renderPopover('preferences', anchorRect, ctx);
  });

  root.querySelectorAll('[data-pop-accent]').forEach((el) => {
    el.addEventListener('click', () => {
      store.updateSettings({ accent: el.dataset.popAccent });
      renderPopover('preferences', anchorRect, ctx);
    });
  });

  root.querySelector('#pop-add-user')?.addEventListener('click', () => {
    ctx.closePopover();
    ctx.openModal('add-user');
  });

  root.querySelector('#pop-signout')?.addEventListener('click', () => {
    ctx.closePopover();
    ctx.signOut();
  });
}

/* ---- Command Palette (⌘K) ---- */
export function openCommandPalette(initialQuery = '', ctx) {
  const root = document.getElementById('palette-root');
  if (!root) return;
  const s = store.state;
  const role = store.getRole();

  const buildItems = (query) => {
    const q = query.trim().toLowerCase();
    const list = [];

    NAV_ITEMS.filter((n) => role.tabs.includes(n.id)).forEach((n) => {
      list.push({ title: n.label, meta: 'Navigate', ic: n.icon, run: () => ctx.navigate(n.id) });
    });
    list.push({ title: 'Settings & Configuration', meta: 'Navigate', ic: 'settings', run: () => ctx.navigate('settings') });

    s.patients.forEach((p) => {
      list.push({
        title: `${p.name} (${p.id})`,
        meta: `${p.department} · ${p.status}`,
        ic: 'user',
        run: () => openPatientDrawer(p.id, ctx),
      });
    });

    s.users.forEach((u) => {
      list.push({
        title: `${u.name} (@${u.username})`,
        meta: `${ROLES[u.roleId]?.label} · ${u.department}`,
        ic: 'users',
        run: () => ctx.navigate('settings'),
      });
    });

    s.rooms.forEach((r) => {
      list.push({
        title: `${r.code} — ${r.wing}`,
        meta: `${r.status} · ${r.assignee}`,
        ic: 'bed',
        run: () => ctx.navigate('room'),
      });
    });

    if (!q) return list.slice(0, 12);
    return list.filter((it) => `${it.title} ${it.meta}`.toLowerCase().includes(q)).slice(0, 14);
  };

  let selectedIdx = 0;

  const draw = (query) => {
    const items = buildItems(query);
    if (selectedIdx >= items.length) selectedIdx = 0;
    const listEl = root.querySelector('#pal-list');
    if (!listEl) return;
    listEl.innerHTML = items.length
      ? items
          .map(
            (it, idx) => `
          <button class="palette__item ${idx === selectedIdx ? 'is-selected' : ''}" style="--i:${idx}" data-pal-idx="${idx}">
            <span style="display:inline-flex;align-items:center;gap:10px;font-weight:600">
              <span style="color:var(--accent)">${icon(it.ic, 16)}</span>
              <span>${escapeHtml(it.title)}</span>
            </span>
            <span style="font-size:11.5px;color:var(--mute)">${escapeHtml(it.meta)}</span>
          </button>
        `
          )
          .join('')
      : `<div style="padding:26px;text-align:center;color:var(--mute)">No matching patients, rooms, or team members.</div>`;

    listEl.querySelectorAll('[data-pal-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = items[Number(btn.dataset.palIdx)];
        root.innerHTML = '';
        picked?.run();
      });
    });
  };

  root.innerHTML = `
    <div class="veil" id="pal-veil">
      <div class="palette" role="dialog" aria-label="Search HospitIQ">
        <div class="palette__input-wrap">
          <span style="color:var(--accent)">${icon('search', 18)}</span>
          <input class="palette__input" id="pal-input" value="${escapeHtml(initialQuery)}" placeholder="Search patients, staff (Jamil, Mary, Millagros, Alondra...), rooms..." />
          <button class="icon-btn icon-btn--sm" id="pal-close" aria-label="Close">${icon('x', 15)}</button>
        </div>
        <div class="palette__list" id="pal-list"></div>
      </div>
    </div>
  `;

  const input = root.querySelector('#pal-input');
  draw(initialQuery);
  input?.focus();

  input?.addEventListener('input', () => {
    selectedIdx = 0;
    draw(input.value);
  });

  input?.addEventListener('keydown', (e) => {
    const items = buildItems(input.value);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      selectedIdx = (selectedIdx + 1) % Math.max(1, items.length);
      draw(input.value);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      selectedIdx = (selectedIdx - 1 + Math.max(1, items.length)) % Math.max(1, items.length);
      draw(input.value);
    } else if (e.key === 'Enter' && items[selectedIdx]) {
      e.preventDefault();
      const picked = items[selectedIdx];
      root.innerHTML = '';
      picked.run();
    }
  });

  root.querySelector('#pal-close')?.addEventListener('click', () => (root.innerHTML = ''));
  root.querySelector('#pal-veil')?.addEventListener('click', (e) => {
    if (e.target.id === 'pal-veil') root.innerHTML = '';
  });
}

/* ---- Modals ---- */
export function openModal(type, payload = {}, ctx) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  const s = store.state;
  const staffOptions = s.users.map((u) => `<option value="${escapeHtml(u.name)}">${escapeHtml(u.name)} (${ROLES[u.roleId]?.label})</option>`).join('');

  let title = '';
  let body = '';

  if (type === 'admit-patient') {
    title = 'Admit New Patient';
    body = `
      <form id="modal-form" class="form-grid">
        <div class="field field--full">
          <label>Patient Full Name</label>
          <input name="name" placeholder="e.g. Lucas Rivera" required />
        </div>
        <div class="field">
          <label>Department &amp; Wing</label>
          <select name="department">
            <option>Cardiology · Wing B</option>
            <option>Emergency &amp; ICU · Fl 2</option>
            <option>Pediatrics · Wing A</option>
            <option>Radiology &amp; MRI</option>
            <option>Central Pharmacy · Med</option>
          </select>
        </div>
        <div class="field">
          <label>Assigned Staff Member</label>
          <select name="assignee">${staffOptions}</select>
        </div>
        <div class="field">
          <label>Attending Physician</label>
          <input name="physician" value="Dr. Elena Rostova" required />
        </div>
        <div class="field">
          <label>Estimated Billing ($)</label>
          <input name="amount" type="number" value="2850" min="100" required />
        </div>
        <div class="field">
          <label>Insurance</label>
          <input name="insurance" value="BlueCross PPO" />
        </div>
        <div class="field">
          <label>Care Status</label>
          <select name="status">
            <option value="In Progress">In Progress</option>
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
        <div class="field field--full">
          <label>Clinical Notes</label>
          <textarea name="notes" rows="2" placeholder="Intake summary & handoff instructions..."></textarea>
        </div>
        <div class="field--full" style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px">
          <button type="button" class="btn btn--ghost" data-close-modal>Cancel</button>
          <button type="submit" class="btn btn--primary">Admit Patient</button>
        </div>
      </form>
    `;
  } else if (type === 'new-schedule') {
    title = 'Book Clinical Schedule / Rounds';
    body = `
      <form id="modal-form" class="form-grid">
        <div class="field field--full">
          <label>Session Title</label>
          <input name="title" placeholder="e.g. Cardiology Ward Briefing" required />
        </div>
        <div class="field">
          <label>Day</label>
          <select name="day">
            <option>Mon</option><option>Tue</option><option selected>Wed</option><option>Thu</option><option>Fri</option><option>Sat</option><option>Sun</option>
          </select>
        </div>
        <div class="field">
          <label>Time Range</label>
          <input name="time" value="03:00 pm - 04:00 pm" required />
        </div>
        <div class="field">
          <label>Department</label>
          <input name="department" value="Cardiology · Wing B" required />
        </div>
        <div class="field">
          <label>Host / Lead</label>
          <select name="host">${staffOptions}</select>
        </div>
        <div class="field--full" style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px">
          <button type="button" class="btn btn--ghost" data-close-modal>Cancel</button>
          <button type="submit" class="btn btn--primary">Book Schedule</button>
        </div>
      </form>
    `;
  } else if (type === 'new-report') {
    title = 'Log Operational Alert / Report';
    body = `
      <form id="modal-form" class="form-grid">
        <div class="field field--full">
          <label>Alert Title</label>
          <input name="title" placeholder="e.g. ICU Bed Sanitization Needed" required />
        </div>
        <div class="field">
          <label>Location / Ward</label>
          <input name="location" value="Wing B · Floor 3" required />
        </div>
        <div class="field">
          <label>Assign To</label>
          <select name="assignee">${staffOptions}</select>
        </div>
        <div class="field">
          <label>Priority</label>
          <select name="priority">
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
        <div class="field field--full">
          <label>Instructions</label>
          <textarea name="notes" rows="2" placeholder="Specify room number, supplies, or transport notes..."></textarea>
        </div>
        <div class="field--full" style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px">
          <button type="button" class="btn btn--ghost" data-close-modal>Cancel</button>
          <button type="submit" class="btn btn--primary">Dispatch Alert</button>
        </div>
      </form>
    `;
  } else if (type === 'live-meeting') {
    const sch = s.schedules.find((x) => x.id === payload.id) || s.schedules[0];
    title = 'Live Clinical Huddle';
    body = `
      <div style="background:var(--dark);color:#fff;border-radius:18px;padding:18px;margin-bottom:14px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px">
          <span class="status-badge" style="background:rgba(0,174,239,0.22);color:#9ce0fa"><span class="live-dot"></span>CONNECTED · ENCRYPTED</span>
          <span style="font-size:12px;color:rgba(255,255,255,0.65)" id="meeting-timer">00:01</span>
        </div>
        <h4 style="margin:0 0 6px;font-size:18px">${escapeHtml(sch.title)}</h4>
        <div style="font-size:12.5px;color:rgba(255,255,255,0.72)">${escapeHtml(sch.time)} · ${escapeHtml(sch.department)} · Host: ${escapeHtml(sch.host)}</div>
        <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
          ${sch.attendees.map((a) => `<span style="padding:4px 10px;border-radius:999px;background:rgba(255,255,255,0.12);font-size:11.5px;font-weight:600">${escapeHtml(a)}</span>`).join('')}
        </div>
      </div>
      <div class="field">
        <label>Session Handover Notes</label>
        <textarea id="meeting-note" rows="3" placeholder="Capture clinical action items..."></textarea>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:14px">
        <span style="font-size:11.5px;color:var(--mute)">Room: ${escapeHtml(sch.roomLink)}</span>
        <div style="display:flex;gap:8px">
          <button type="button" class="btn btn--ghost" data-close-modal>Leave</button>
          <button type="button" class="btn btn--primary" id="save-meeting-log">Save Handover &amp; End</button>
        </div>
      </div>
    `;
  } else if (type === 'receipt') {
    const p = s.patients.find((x) => x.id === payload.id) || s.patients[0];
    title = `Patient Receipt — ${p.id}.pdf`;
    body = `
      <div class="receipt-sheet" id="printable-receipt">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding-bottom:12px;border-bottom:1px solid var(--line)">
          <div>
            <div style="font-size:17px;font-weight:800;color:var(--accent-700)">HospitIQ Medical Center</div>
            <div style="font-size:11.5px;color:var(--mute)">Official Clinical &amp; Billing Statement</div>
          </div>
          <div style="text-align:right">
            <div style="font-weight:800">${escapeHtml(p.id)}</div>
            <div style="font-size:11.5px;color:var(--mute)">Issued ${escapeHtml(p.date)}, 2026</div>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0;font-size:12.5px">
          <div><span style="color:var(--mute)">Patient:</span><br><strong>${escapeHtml(p.name)}</strong></div>
          <div><span style="color:var(--mute)">Record / Room:</span><br><strong>${escapeHtml(p.handle)}</strong></div>
          <div><span style="color:var(--mute)">Department:</span><br><strong>${escapeHtml(p.department)}</strong></div>
          <div><span style="color:var(--mute)">Assigned Staff:</span><br><strong>${escapeHtml(p.assignee)}</strong></div>
          <div><span style="color:var(--mute)">Attending Physician:</span><br><strong>${escapeHtml(p.physician)}</strong></div>
          <div><span style="color:var(--mute)">Insurance Carrier:</span><br><strong>${escapeHtml(p.insurance)}</strong></div>
        </div>
        <div style="padding:12px;border-radius:12px;background:var(--card);border:1px solid var(--line);display:flex;justify-content:space-between;align-items:center">
          <div>
            <div style="font-size:11.5px;color:var(--mute)">Total Clinical Statement (${escapeHtml(p.status)})</div>
            <div style="font-size:12px;color:var(--ink-2);margin-top:2px">${escapeHtml(p.notes)}</div>
          </div>
          <div style="font-size:22px;font-weight:800;color:var(--ink)">${formatMoney(p.amount)}</div>
        </div>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px">
        <button type="button" class="btn btn--ghost" data-close-modal>Close</button>
        <button type="button" class="btn btn--primary" id="btn-print-receipt">${icon('printer', 15)} Print / Save PDF</button>
      </div>
    `;
  } else if (type === 'compose-message') {
    title = 'New Hospital Message';
    body = `
      <form id="modal-form" class="form-grid">
        <div class="field">
          <label>Recipient</label>
          <select name="to">
            <option value="All Team">All Team (9 Staff)</option>
            <option value="Leadership">Leadership (Jamil, Mary, Millagros)</option>
            ${staffOptions}
          </select>
        </div>
        <div class="field">
          <label>Priority</label>
          <select name="priority">
            <option value="Normal">Normal</option>
            <option value="High">High</option>
          </select>
        </div>
        <div class="field field--full">
          <label>Subject</label>
          <input name="subject" placeholder="e.g. Shift 2 Bed Readiness Update" required />
        </div>
        <div class="field field--full">
          <label>Message</label>
          <textarea name="body" rows="3" placeholder="Write handover or coordination update..." required></textarea>
        </div>
        <div class="field--full" style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px">
          <button type="button" class="btn btn--ghost" data-close-modal>Cancel</button>
          <button type="submit" class="btn btn--primary">Send Message</button>
        </div>
      </form>
    `;
  } else if (type === 'add-user') {
    title = 'Provision New Staff Account';
    body = `
      <form id="modal-form" class="form-grid">
        <div class="field field--full">
          <label>Full Name</label>
          <input name="name" placeholder="e.g. Sofia Mendoza" required />
        </div>
        <div class="field">
          <label>Username</label>
          <input name="username" placeholder="e.g. sofia.mendoza" required />
        </div>
        <div class="field">
          <label>Password</label>
          <input name="password" type="password" value="hospit2026" minlength="4" required />
        </div>
        <div class="field">
          <label>Role</label>
          <select name="roleId">
            <option value="worker">Worker</option>
            <option value="leader">Leader</option>
            <option value="supervisor">Supervisor</option>
            <option value="manager">Manager</option>
          </select>
        </div>
        <div class="field">
          <label>Department</label>
          <input name="department" value="Cardiology · Wing B" required />
        </div>
        <div class="field--full" style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px">
          <button type="button" class="btn btn--ghost" data-close-modal>Cancel</button>
          <button type="submit" class="btn btn--primary">Create Account</button>
        </div>
      </form>
    `;
  }

  root.innerHTML = `
    <div class="veil" id="modal-veil">
      <div class="modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
        <div class="modal__head">
          <h3>${escapeHtml(title)}</h3>
          <button class="icon-btn icon-btn--sm" data-close-modal aria-label="Close">${icon('x', 15)}</button>
        </div>
        ${body}
      </div>
    </div>
  `;

  let timerHandle = null;
  const close = () => {
    if (timerHandle) clearInterval(timerHandle);
    root.innerHTML = '';
  };

  root.querySelectorAll('[data-close-modal]').forEach((b) => b.addEventListener('click', close));
  root.querySelector('#modal-veil')?.addEventListener('click', (e) => {
    if (e.target.id === 'modal-veil') close();
  });

  if (type === 'live-meeting') {
    let sec = 1;
    const tEl = root.querySelector('#meeting-timer');
    timerHandle = setInterval(() => {
      sec += 1;
      if (tEl) tEl.textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
    }, 1000);
    root.querySelector('#save-meeting-log')?.addEventListener('click', () => {
      const note = root.querySelector('#meeting-note')?.value?.trim();
      store.logAudit(`Completed clinical huddle${note ? `: ${note.slice(0, 60)}` : ''}`);
      store.save();
      ctx.toast('Clinical huddle notes saved to audit log', 'good');
      close();
    });
  }

  if (type === 'receipt') {
    root.querySelector('#btn-print-receipt')?.addEventListener('click', () => {
      ctx.toast('Opening print / PDF dialog...', 'good');
      window.print();
    });
  }

  root.querySelector('#modal-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(fd.entries());

    if (type === 'admit-patient') {
      const p = store.admitPatient(data);
      close();
      ctx.toast(`Admitted ${p.name} (${p.id})`, 'good');
      launchConfetti();
    } else if (type === 'new-schedule') {
      store.addSchedule(data);
      close();
      ctx.toast(`Booked "${data.title}"`, 'good');
    } else if (type === 'new-report') {
      store.addReport(data);
      close();
      ctx.toast(`Alert dispatched to ${data.assignee}`, 'good');
    } else if (type === 'compose-message') {
      store.createInboxThread(data);
      close();
      ctx.toast(`Message sent to ${data.to}`, 'good');
    } else if (type === 'add-user') {
      const res = store.registerUser(data);
      if (!res.ok) {
        ctx.toast(res.error, 'warn');
        return;
      }
      close();
      ctx.toast(`Provisioned @${res.user.username} (${ROLES[res.user.roleId].label})`, 'good');
      launchConfetti();
    }
  });
}

/* ---- Slide-In Detail Drawers ---- */
export function openPatientDrawer(patientId, ctx) {
  const root = document.getElementById('drawer-root');
  const p = store.state.patients.find((x) => x.id === patientId);
  if (!root || !p) return;
  const canEdit = store.hasPerm('managePatients') || p.assignee === store.currentUser?.name;

  root.innerHTML = `
    <div class="drawer-veil" id="drawer-veil">
      <aside class="drawer" role="dialog" aria-label="Patient details">
        <div class="modal__head" style="margin-bottom:0">
          <div style="display:flex;align-items:center;gap:10px">
            ${renderAvatar(p.name, p.avatarSeed, 'avatar--lg')}
            <div>
              <h3 style="margin:0;font-size:17px">${escapeHtml(p.name)}</h3>
              <div style="font-size:12px;color:var(--mute)">${escapeHtml(p.id)} · ${escapeHtml(p.handle)}</div>
            </div>
          </div>
          <button class="icon-btn icon-btn--sm" id="drawer-close">${icon('x', 15)}</button>
        </div>

        <div class="card" style="padding:14px;box-shadow:none;background:var(--sunk)">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:12.5px">
            <div><span style="color:var(--mute)">Department</span><br><strong>${escapeHtml(p.department)}</strong></div>
            <div><span style="color:var(--mute)">Assigned Staff</span><br><strong>${escapeHtml(p.assignee)}</strong></div>
            <div><span style="color:var(--mute)">Physician</span><br><strong>${escapeHtml(p.physician)}</strong></div>
            <div><span style="color:var(--mute)">Statement</span><br><strong>${formatMoney(p.amount)}</strong></div>
          </div>
        </div>

        <div>
          <div style="font-size:12px;font-weight:700;color:var(--mute);margin-bottom:6px">CLINICAL NOTES</div>
          <p style="margin:0;font-size:13px;line-height:1.55;color:var(--ink-2)">${escapeHtml(p.notes)}</p>
        </div>

        <div>
          <div style="font-size:12px;font-weight:700;color:var(--mute);margin-bottom:8px">UPDATE CARE STATUS</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${['In Progress', 'Pending', 'Completed']
              .map(
                (st) => `
              <button class="btn btn--sm ${p.status === st ? 'btn--primary' : 'btn--ghost'}" data-set-pstatus="${st}" ${canEdit ? '' : 'disabled'}>
                ${st}
              </button>
            `
              )
              .join('')}
          </div>
          ${!canEdit ? `<div style="font-size:11px;color:var(--mute);margin-top:6px">Only assigned staff or leadership can change this patient's status.</div>` : ''}
        </div>

        <div style="margin-top:auto;display:flex;gap:8px">
          <button class="btn btn--primary" style="flex:1" id="drawer-open-receipt">${icon('download', 15)} Open Receipt.pdf</button>
        </div>
      </aside>
    </div>
  `;

  const close = () => (root.innerHTML = '');
  root.querySelector('#drawer-close')?.addEventListener('click', close);
  root.querySelector('#drawer-veil')?.addEventListener('click', (e) => {
    if (e.target.id === 'drawer-veil') close();
  });
  root.querySelector('#drawer-open-receipt')?.addEventListener('click', () => {
    close();
    openModal('receipt', { id: p.id }, ctx);
  });
  root.querySelectorAll('[data-set-pstatus]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.setPstatus;
      store.updatePatientStatus(p.id, next);
      ctx.toast(`${p.name} marked ${next}`, 'good');
      if (next === 'Completed') launchConfetti(btn);
      openPatientDrawer(p.id, ctx);
    });
  });
}

export function openReportDrawer(reportId, ctx) {
  const root = document.getElementById('drawer-root');
  const rep = store.state.reports.find((r) => r.id === reportId);
  if (!root || !rep) return;
  const canReassign = store.hasPerm('manageReports');
  const canResolve = canReassign || rep.assignee === store.currentUser?.name;

  root.innerHTML = `
    <div class="drawer-veil" id="drawer-veil">
      <aside class="drawer" role="dialog" aria-label="Operational report">
        <div class="modal__head" style="margin-bottom:0">
          <div>
            <h3 style="margin:0;font-size:17px">${escapeHtml(rep.title)}</h3>
            <div style="font-size:12px;color:var(--mute)">${escapeHtml(rep.location)} · ${escapeHtml(rep.time)}</div>
          </div>
          <button class="icon-btn icon-btn--sm" id="drawer-close">${icon('x', 15)}</button>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <span class="status-badge ${rep.status === 'Resolved' ? 'status-badge--good' : 'status-badge--accent'}">${rep.status}</span>
          <span class="status-badge ${rep.priority === 'High' ? 'status-badge--bad' : 'status-badge--warn'}">${rep.priority} Priority</span>
        </div>

        <p style="margin:0;font-size:13px;line-height:1.55;color:var(--ink-2)">${escapeHtml(rep.notes)}</p>

        <div class="field">
          <label>Assigned Team Member</label>
          <select id="rep-reassign" ${canReassign ? '' : 'disabled'}>
            ${store.state.users
              .map(
                (u) =>
                  `<option value="${escapeHtml(u.name)}" ${u.name === rep.assignee ? 'selected' : ''}>${escapeHtml(u.name)} (${ROLES[u.roleId]?.label})</option>`
              )
              .join('')}
          </select>
        </div>

        <div style="margin-top:auto;display:flex;gap:8px">
          <button class="btn btn--primary" style="flex:1" id="rep-toggle-status" ${canResolve ? '' : 'disabled'}>
            ${icon('checkCircle', 15)} ${rep.status === 'Resolved' ? 'Reopen Alert' : 'Mark Resolved'}
          </button>
        </div>
      </aside>
    </div>
  `;

  const close = () => (root.innerHTML = '');
  root.querySelector('#drawer-close')?.addEventListener('click', close);
  root.querySelector('#drawer-veil')?.addEventListener('click', (e) => {
    if (e.target.id === 'drawer-veil') close();
  });
  root.querySelector('#rep-reassign')?.addEventListener('change', (e) => {
    store.reassignReport(rep.id, e.target.value);
    ctx.toast(`Reassigned to ${e.target.value}`, 'good');
  });
  root.querySelector('#rep-toggle-status')?.addEventListener('click', (e) => {
    const updated = store.toggleReportStatus(rep.id);
    ctx.toast(`Alert marked ${updated.status}`, 'good');
    if (updated.status === 'Resolved') launchConfetti(e.currentTarget);
    openReportDrawer(rep.id, ctx);
  });
}
