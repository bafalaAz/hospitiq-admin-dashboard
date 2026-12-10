/* ==========================================================================
   HospitIQ Username & Password Authentication Screen + 9-Person Test Roster
   ========================================================================== */

import { DEMO_PASSWORD, ROLES } from './data.js';
import { brandMark, icon, renderAvatar } from './icons.js';
import { escapeHtml, store } from './store.js';

const authUi = {
  mode: 'login', // 'login' | 'register'
  username: '',
  password: '',
  showPassword: false,
  selectedUserId: null,
  error: '',
  shake: false,
};

export function renderAuthScreen() {
  const isRegister = authUi.mode === 'register';
  const users = store.state.users;
  const roleOrder = { manager: 0, supervisor: 1, leader: 2, worker: 3 };
  const sortedUsers = [...users].sort((a, b) => (roleOrder[a.roleId] ?? 9) - (roleOrder[b.roleId] ?? 9));

  return `
    <div class="auth-page">
      <div class="auth-shell">
        <!-- Left Obsidian + Cyan Identity Hero -->
        <aside class="auth-hero">
          <div class="auth-hero__top">
            <div class="auth-brand">
              <span class="brand__mark">${brandMark(20)}</span>
              <span>HospitIQ</span>
            </div>
          </div>

          <div class="auth-hero__body">
            <span class="auth-pill">
              <span class="live-dot"></span>
              AI-Powered Hospital Operations · RBAC
            </span>
            <h2 class="auth-headline">Intelligent care,<br /><span>unified command.</span></h2>
            <p class="auth-desc">
              Sign in with your HospitIQ username and password to access your role-scoped hospital management workspace — from executive financials and bed utilization to shift floor assignments.
            </p>

            <div class="auth-hero-metrics">
              <div class="auth-hero-metric" style="--i:0">
                <span>Manager · Hospital Command</span>
                <strong>Jamil Walai</strong>
              </div>
              <div class="auth-hero-metric" style="--i:1">
                <span>Supervisor · Clinical Ops</span>
                <strong>Mary Luong</strong>
              </div>
              <div class="auth-hero-metric" style="--i:2">
                <span>Leader · Inpatient Floor</span>
                <strong>Millagros Correa</strong>
              </div>
              <div class="auth-hero-metric" style="--i:3">
                <span>Active Frontline Workers</span>
                <strong>6 STAFF ON DUTY</strong>
              </div>
            </div>
          </div>

          <div class="auth-hero__foot">
            <span>HospitIQ Admin v2.0 · v55 Motion Engine</span>
            <button type="button" class="btn btn--xs" style="background:rgba(255,255,255,0.1);color:#fff" id="auth-reset-demo">
              ${icon('refresh', 13)} Reset Demo
            </button>
          </div>
        </aside>

        <!-- Right Username & Password Form + Test Directory -->
        <section class="auth-card ${authUi.shake ? 'is-shake' : ''}">
          <div>
            <div class="auth-card__head">
              <div>
                <h1>${isRegister ? 'Create staff account' : 'Sign in to HospitIQ'}</h1>
                <p>${isRegister ? 'Register a new username, password & hospital role' : 'Connect using your assigned username and password'}</p>
              </div>
              <div class="segmented" role="tablist">
                <button type="button" class="segmented__btn ${!isRegister ? 'is-active' : ''}" data-auth-mode="login">Sign In</button>
                <button type="button" class="segmented__btn ${isRegister ? 'is-active' : ''}" data-auth-mode="register">Register</button>
              </div>
            </div>

            ${
              authUi.error
                ? `<div class="auth-error" role="alert">${icon('alert', 16)}<span>${escapeHtml(authUi.error)}</span></div>`
                : ''
            }

            ${
              !isRegister
                ? `
                <form class="auth-form" id="auth-login-form" autocomplete="off">
                  <div class="field">
                    <label for="login-username">
                      <span>Username</span>
                      <span style="font-size:11px;color:var(--mute);font-weight:500">e.g. jamil.walai, mary.luong</span>
                    </label>
                    <input
                      id="login-username"
                      name="username"
                      type="text"
                      value="${escapeHtml(authUi.username)}"
                      placeholder="Enter your username"
                      required
                    />
                  </div>

                  <div class="field">
                    <label for="login-password">
                      <span>Password</span>
                      <span style="font-size:11px;color:var(--accent-700);font-weight:700">Test password: ${DEMO_PASSWORD}</span>
                    </label>
                    <div class="password-wrap">
                      <input
                        id="login-password"
                        name="password"
                        type="${authUi.showPassword ? 'text' : 'password'}"
                        value="${escapeHtml(authUi.password)}"
                        placeholder="Enter your password"
                        required
                      />
                      <button type="button" class="password-toggle" id="toggle-pw-vis" aria-label="Toggle password visibility">
                        ${icon(authUi.showPassword ? 'eyeOff' : 'eye', 16)}
                      </button>
                    </div>
                  </div>

                  <button type="submit" class="btn btn--primary btn--shine" style="width:100%;height:44px;margin-top:4px;font-size:14px">
                    ${icon('shield', 16)}
                    <span>Connect to Dashboard</span>
                  </button>
                </form>

                <div class="auth-divider">Test Accounts (${sortedUsers.length}) — Click to fill · Double-click to connect</div>

                <div class="test-roster" role="list">
                  ${sortedUsers
                    .map((u, idx) => {
                      const role = ROLES[u.roleId] || ROLES.worker;
                      const isSel = authUi.selectedUserId === u.id;
                      return `
                        <button
                          type="button"
                          class="test-user-card ${isSel ? 'is-selected' : ''}"
                          style="--i:${idx}"
                          data-fill-user="${u.id}"
                          title="Username: ${u.username} | Password: ${u.password} (${role.label})"
                        >
                          ${renderAvatar(u.name, u.avatarSeed, 'avatar--sm')}
                          <div class="test-user-card__meta">
                            <strong>${escapeHtml(u.name)}</strong>
                            <small>@${escapeHtml(u.username)}</small>
                          </div>
                          <span class="role-pill ${role.badgeClass}">${role.label}</span>
                        </button>
                      `;
                    })
                    .join('')}
                </div>
              `
                : `
                <form class="auth-form" id="auth-register-form" autocomplete="off">
                  <div class="form-grid">
                    <div class="field field--full">
                      <label for="reg-name">Full Name</label>
                      <input id="reg-name" name="name" placeholder="e.g. Elena Vasquez" required />
                    </div>
                    <div class="field">
                      <label for="reg-username">Username</label>
                      <input id="reg-username" name="username" placeholder="e.g. elena.vasquez" required />
                    </div>
                    <div class="field">
                      <label for="reg-password">Password</label>
                      <input id="reg-password" name="password" type="password" value="${DEMO_PASSWORD}" minlength="4" required />
                    </div>
                    <div class="field">
                      <label for="reg-role">Hospital Role</label>
                      <select id="reg-role" name="roleId">
                        <option value="worker">Worker (Frontline Staff)</option>
                        <option value="leader">Leader (Floor Operations)</option>
                        <option value="supervisor">Supervisor (Clinical Ops)</option>
                        <option value="manager">Manager (Full Admin)</option>
                      </select>
                    </div>
                    <div class="field">
                      <label for="reg-dept">Department</label>
                      <input id="reg-dept" name="department" value="Cardiology · Wing B" required />
                    </div>
                  </div>
                  <button type="submit" class="btn btn--primary btn--shine" style="width:100%;height:44px;margin-top:8px">
                    ${icon('userPlus', 16)}
                    <span>Create Account &amp; Sign In</span>
                  </button>
                </form>
              `
            }
          </div>

          <div class="auth-card__foot">
            <span>Role-enforced access · Audit trail active</span>
            <span>All 9 test users use password <strong>${DEMO_PASSWORD}</strong></span>
          </div>
        </section>
      </div>
    </div>
  `;
}

export function bindAuthScreen(root, onAuthenticated) {
  root.querySelectorAll('[data-auth-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      authUi.mode = btn.dataset.authMode;
      authUi.error = '';
      authUi.shake = false;
      onAuthenticated('rerender-auth');
    });
  });

  root.querySelector('#toggle-pw-vis')?.addEventListener('click', () => {
    authUi.showPassword = !authUi.showPassword;
    const uIn = root.querySelector('#login-username');
    const pIn = root.querySelector('#login-password');
    if (uIn) authUi.username = uIn.value;
    if (pIn) authUi.password = pIn.value;
    onAuthenticated('rerender-auth');
  });

  root.querySelector('#auth-reset-demo')?.addEventListener('click', () => {
    store.resetDemo();
    authUi.username = '';
    authUi.password = '';
    authUi.selectedUserId = null;
    authUi.error = '';
    onAuthenticated('reset-toast');
  });

  // Clicking a test user fills Username + Password; double-clicking connects right away!
  root.querySelectorAll('[data-fill-user]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const user = store.state.users.find((u) => u.id === btn.dataset.fillUser);
      if (!user) return;
      authUi.selectedUserId = user.id;
      authUi.username = user.username;
      authUi.password = user.password;
      authUi.error = '';
      authUi.shake = false;

      const uIn = root.querySelector('#login-username');
      const pIn = root.querySelector('#login-password');
      if (uIn) uIn.value = user.username;
      if (pIn) pIn.value = user.password;

      root.querySelectorAll('[data-fill-user]').forEach((c) => {
        c.classList.toggle('is-selected', c.dataset.fillUser === user.id);
      });
      uIn?.focus();
    });

    btn.addEventListener('dblclick', () => {
      const user = store.state.users.find((u) => u.id === btn.dataset.fillUser);
      if (!user) return;
      const res = store.login(user.username, user.password);
      if (res.ok) onAuthenticated('signed-in', res.user);
    });
  });

  root.querySelector('#auth-login-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const username = String(fd.get('username') || '');
    const password = String(fd.get('password') || '');
    authUi.username = username;
    authUi.password = password;

    const res = store.login(username, password);
    if (!res.ok) {
      authUi.error = res.error;
      authUi.shake = true;
      onAuthenticated('rerender-auth');
      setTimeout(() => {
        authUi.shake = false;
      }, 450);
      return;
    }
    authUi.error = '';
    authUi.password = '';
    onAuthenticated('signed-in', res.user);
  });

  root.querySelector('#auth-register-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const res = store.registerUser({
      name: String(fd.get('name') || ''),
      username: String(fd.get('username') || ''),
      password: String(fd.get('password') || ''),
      roleId: String(fd.get('roleId') || 'worker'),
      department: String(fd.get('department') || ''),
    });
    if (!res.ok) {
      authUi.error = res.error;
      authUi.shake = true;
      onAuthenticated('rerender-auth');
      return;
    }
    store.login(res.user.username, res.user.password);
    authUi.mode = 'login';
    authUi.error = '';
    onAuthenticated('signed-in', res.user);
  });
}
