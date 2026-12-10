/* ==========================================================================
   Settings, Team Directory (9 Test Accounts), RBAC Configuration & Audit Log
   ========================================================================== */

import { DEMO_PASSWORD, ROLES } from '../data.js';
import { icon, renderAvatar } from '../icons.js';
import { escapeHtml, store } from '../store.js';

const ui = {
  tab: 'team', // 'team' | 'profile' | 'appearance' | 'audit'
};

export function setSettingsTab(tab) {
  if (['team', 'profile', 'appearance', 'audit'].includes(tab)) ui.tab = tab;
}

export function renderSettings() {
  const s = store.state;
  const user = store.currentUser;
  const role = store.getRole(user);
  const isManager = store.hasPerm('manageUsers');

  const accents = [
    { id: 'cyan', color: '#00AEEF', label: 'HospitIQ Cyan' },
    { id: 'teal', color: '#0D9488', label: 'Clinical Teal' },
    { id: 'blue', color: '#2563EB', label: 'Med Blue' },
    { id: 'indigo', color: '#6366F1', label: 'Indigo' },
    { id: 'coral', color: '#F1632D', label: 'v55 Coral' },
  ];

  const roleOrder = { manager: 0, supervisor: 1, leader: 2, worker: 3 };
  const sortedUsers = [...s.users].sort((a, b) => (roleOrder[a.roleId] ?? 9) - (roleOrder[b.roleId] ?? 9));

  return `
    <div>
      <section class="phead">
        <div>
          <div class="phead__eyebrow">Hospital configuration, staff roles, appearance &amp; security audit</div>
          <h1 class="phead__title">Configuration &amp; Team</h1>
        </div>
        <div class="phead__actions">
          <div class="segmented">
            <button class="segmented__btn ${ui.tab === 'team' ? 'is-active' : ''}" data-set-tab="team">Team &amp; Roles (${s.users.length})</button>
            <button class="segmented__btn ${ui.tab === 'profile' ? 'is-active' : ''}" data-set-tab="profile">My Credentials</button>
            <button class="segmented__btn ${ui.tab === 'appearance' ? 'is-active' : ''}" data-set-tab="appearance">Appearance &amp; Motion</button>
            <button class="segmented__btn ${ui.tab === 'audit' ? 'is-active' : ''}" data-set-tab="audit">Audit Trail</button>
          </div>
        </div>
      </section>

      ${
        ui.tab === 'team'
          ? `
          <article class="card" style="--d:80ms">
            <div class="card__head">
              <div>
                <h2 class="card__title">Hospital Staff &amp; Access Hierarchy</h2>
                <p class="card__sub">1 Manager (Jamil Walai) · 1 Supervisor (Mary Luong) · 1 Leader (Millagros Correa) · 6 Workers · Default test password: <strong>${DEMO_PASSWORD}</strong></p>
              </div>
              ${
                isManager
                  ? `<button class="btn btn--sm btn--primary" data-open-modal="add-user">${icon('userPlus', 14)} Add Staff</button>`
                  : `<span class="status-badge status-badge--neutral">${icon('lock', 12)} Role edits restricted to Manager</span>`
              }
            </div>

            <div class="grid-3">
              ${sortedUsers
                .map((u, idx) => {
                  const r = ROLES[u.roleId];
                  const isMe = u.id === user.id;
                  return `
                    <div class="staff-card card" style="--i:${idx};padding:15px;box-shadow:none;background:var(--sunk)">
                      <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
                        ${renderAvatar(u.name, u.avatarSeed)}
                        <div style="min-width:0;flex:1">
                          <div style="font-weight:800;font-size:13.5px;display:flex;align-items:center;gap:6px">
                            <span>${escapeHtml(u.name)}</span>
                            ${isMe ? `<span class="status-badge status-badge--accent" style="font-size:9.5px;padding:1px 6px">YOU</span>` : ''}
                          </div>
                          <div style="font-size:11.5px;color:var(--mute)">@${escapeHtml(u.username)}</div>
                        </div>
                        <span class="role-pill ${r.badgeClass}">${r.label}</span>
                      </div>
                      <div style="font-size:12px;color:var(--ink-2);margin-bottom:4px"><strong>${escapeHtml(u.title)}</strong></div>
                      <div style="font-size:11.5px;color:var(--mute);margin-bottom:10px">${escapeHtml(u.department)} · ${escapeHtml(u.shift)}</div>
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:8px;border-top:1px solid var(--line)">
                        <span style="font-size:11px;color:var(--good);font-weight:700">● ${escapeHtml(u.status)}</span>
                        ${
                          isManager && !isMe
                            ? `<select class="select-pill" style="height:28px;font-size:11px" data-change-role="${u.id}">
                                ${Object.values(ROLES)
                                  .map((ro) => `<option value="${ro.id}" ${u.roleId === ro.id ? 'selected' : ''}>${ro.label}</option>`)
                                  .join('')}
                              </select>`
                            : `<span style="font-size:11px;color:var(--mute)">${escapeHtml(r.label)} Portal</span>`
                        }
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </article>
        `
          : ''
      }

      ${
        ui.tab === 'profile'
          ? `
          <div class="grid-2">
            <article class="card" style="--d:80ms">
              <div class="card__head">
                <h2 class="card__title">My Profile &amp; Password</h2>
                <span class="role-pill ${role.badgeClass}">${role.label}</span>
              </div>
              <form id="profile-form" class="form-grid">
                <div class="field field--full">
                  <label>Full Name</label>
                  <input name="name" value="${escapeHtml(user.name)}" required />
                </div>
                <div class="field">
                  <label>Username (Sign-in ID)</label>
                  <input value="${escapeHtml(user.username)}" disabled />
                </div>
                <div class="field">
                  <label>Department</label>
                  <input name="department" value="${escapeHtml(user.department)}" />
                </div>
                <div class="field field--full">
                  <label>Job Title</label>
                  <input name="title" value="${escapeHtml(user.title)}" />
                </div>
                <div class="field field--full">
                  <label>New Password (leave blank to keep current)</label>
                  <input name="password" type="password" minlength="4" placeholder="Enter new password..." />
                </div>
                <div class="field--full" style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px">
                  <button type="submit" class="btn btn--primary">Save Credentials</button>
                </div>
              </form>
            </article>

            <article class="card" style="--d:140ms">
              <div class="card__head">
                <h2 class="card__title">Role Permissions Matrix</h2>
              </div>
              <p style="margin:0 0 12px;font-size:13px;color:var(--ink-2);line-height:1.5">${escapeHtml(role.summary)}</p>
              <div style="display:flex;flex-wrap:wrap;gap:7px">
                ${role.perms.map((p) => `<span class="status-badge status-badge--accent">${icon('check', 12)} ${escapeHtml(p)}</span>`).join('')}
              </div>
            </article>
          </div>
        `
          : ''
      }

      ${
        ui.tab === 'appearance'
          ? `
          <div class="grid-2">
            <article class="card" style="--d:80ms">
              <div class="card__head">
                <h2 class="card__title">Visual Theme &amp; Dashboard v55 Motion</h2>
              </div>
              <div style="display:flex;flex-direction:column;gap:16px">
                <div style="display:flex;align-items:center;justify-content:space-between">
                  <div>
                    <div style="font-weight:700">Dark Mode</div>
                    <div style="font-size:12px;color:var(--mute)">Switch between crisp HospitIQ Light and Clinical Slate Dark</div>
                  </div>
                  <button class="switch ${s.settings.theme === 'dark' ? 'is-on' : ''}" id="set-theme"></button>
                </div>
                <div style="display:flex;align-items:center;justify-content:space-between">
                  <div>
                    <div style="font-weight:700">Compact Density</div>
                    <div style="font-size:12px;color:var(--mute)">Tighter padding for high-density clinical monitoring</div>
                  </div>
                  <button class="switch ${s.settings.density === 'compact' ? 'is-on' : ''}" id="set-density"></button>
                </div>
                <div style="display:flex;align-items:center;justify-content:space-between">
                  <div>
                    <div style="font-weight:700">Calm / Reduce Motion</div>
                    <div style="font-size:12px;color:var(--mute)">Disables spring nav pill, blur-scale transitions, and chart draw-ins</div>
                  </div>
                  <button class="switch ${s.settings.reduceMotion ? 'is-on' : ''}" id="set-motion"></button>
                </div>
                <div>
                  <div style="font-weight:700;margin-bottom:10px">Accent Palette</div>
                  <div class="swatches">
                    ${accents
                      .map(
                        (a) =>
                          `<button class="swatch ${s.settings.accent === a.id ? 'is-active' : ''}" data-set-accent="${a.id}" style="background:${a.color}" title="${a.label}"></button>`
                      )
                      .join('')}
                  </div>
                </div>
              </div>
            </article>

            <article class="card" style="--d:140ms">
              <div class="card__head">
                <h2 class="card__title">Workspace Maintenance</h2>
              </div>
              <p style="margin:0 0 14px;font-size:13px;color:var(--ink-2)">Reset all hospital patients, schedules, rooms, inbox threads, and test accounts back to factory defaults.</p>
              <button class="btn btn--danger" id="set-reset-demo">${icon('refresh', 15)} Reset Demo Data</button>
            </article>
          </div>
        `
          : ''
      }

      ${
        ui.tab === 'audit'
          ? `
          <article class="card" style="--d:80ms">
            <div class="card__head">
              <h2 class="card__title">Hospital Security &amp; Action Audit Log</h2>
              <span class="status-badge status-badge--good">${s.auditLog.length} Recorded Events</span>
            </div>
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Actor</th>
                    <th>Role</th>
                    <th>Recorded Action</th>
                  </tr>
                </thead>
                <tbody>
                  ${s.auditLog
                    .map(
                      (a, idx) => `
                    <tr style="--i:${idx}">
                      <td style="color:var(--mute)">${escapeHtml(a.time)}</td>
                      <td style="font-weight:700">${escapeHtml(a.actor)}</td>
                      <td><span class="status-badge status-badge--neutral">${escapeHtml(a.role)}</span></td>
                      <td>${escapeHtml(a.action)}</td>
                    </tr>
                  `
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
          </article>
        `
          : ''
      }
    </div>
  `;
}

export function bindSettings(root, ctx) {
  root.querySelectorAll('[data-set-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.tab = btn.dataset.setTab;
      ctx.rerender();
    });
  });

  root.querySelectorAll('[data-change-role]').forEach((sel) => {
    sel.addEventListener('change', (e) => {
      store.updateUserRole(sel.dataset.changeRole, e.target.value);
      ctx.toast('Staff role updated successfully', 'good');
    });
  });

  root.querySelector('#profile-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    store.updateMyProfile(Object.fromEntries(fd.entries()));
    ctx.toast('Credentials and profile updated', 'good');
  });

  root.querySelector('#set-theme')?.addEventListener('click', () => {
    store.updateSettings({ theme: store.state.settings.theme === 'dark' ? 'light' : 'dark' });
  });
  root.querySelector('#set-density')?.addEventListener('click', () => {
    store.updateSettings({ density: store.state.settings.density === 'compact' ? 'comfortable' : 'compact' });
  });
  root.querySelector('#set-motion')?.addEventListener('click', () => {
    store.updateSettings({ reduceMotion: !store.state.settings.reduceMotion });
  });
  root.querySelectorAll('[data-set-accent]').forEach((btn) => {
    btn.addEventListener('click', () => store.updateSettings({ accent: btn.dataset.setAccent }));
  });

  root.querySelector('#set-reset-demo')?.addEventListener('click', () => {
    store.resetDemo();
    ctx.toast('Demo hospital data restored', 'good');
  });
}
