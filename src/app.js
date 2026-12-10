/* ==========================================================================
   HospitIQ Main Bootstrap — Auth Gate, Hash Router, Exact Dashboard v55
   Sliding Spring Pill, 175ms Blur-Scale Stage Transitions & Word Reveal
   ========================================================================== */

import { bindAuthScreen, renderAuthScreen } from './auth.js';
import { activateChartAnimations } from './charts.js';
import { brandMark, icon, renderAvatar } from './icons.js';
import {
  launchConfetti,
  NAV_ITEMS,
  openCommandPalette,
  openModal,
  openPatientDrawer,
  openReportDrawer,
  renderPopover,
  showToast,
} from './overlays.js';
import { escapeHtml, store } from './store.js';
import { bindAppointments, renderAppointments } from './views/appointments.js';
import { bindAssistant, renderAssistant } from './views/assistant.js';
import { bindDashboard, renderDashboard, resetDashboardTransientUi } from './views/dashboard.js';
import { bindInbox, renderInbox } from './views/inbox.js';
import { bindPayments, renderPayments } from './views/payments.js';
import { bindRooms, renderRooms } from './views/rooms.js';
import { bindSettings, renderSettings, setSettingsTab } from './views/settings.js';

const VIEWS = {
  dashboard: { render: renderDashboard, bind: bindDashboard },
  appointment: { render: renderAppointments, bind: bindAppointments },
  inbox: { render: renderInbox, bind: bindInbox },
  room: { render: renderRooms, bind: bindRooms },
  payment: { render: renderPayments, bind: bindPayments },
  assistant: { render: renderAssistant, bind: bindAssistant },
  settings: { render: renderSettings, bind: bindSettings },
};

let currentRoute = 'dashboard';
let openPopoverType = null;
let tooltipEl = null;
let settleTimer = null;
let leaveTimer = null;
let isMountedShell = false;

function parseHash() {
  const raw = (window.location.hash || '#/dashboard').replace(/^#\/?/, '').split('?')[0].toLowerCase();
  const role = store.getRole();
  if (raw === 'settings') return 'settings';
  if (VIEWS[raw] && role.tabs.includes(raw)) return raw;
  return 'dashboard';
}

function positionNavThumb(instant = false) {
  const rail = document.getElementById('nav-rail');
  const thumb = document.getElementById('nav-thumb');
  if (!rail || !thumb) return;
  const active = rail.querySelector(`.nav__tab[data-route="${currentRoute}"]`);
  if (!active) {
    thumb.style.opacity = '0';
    return;
  }
  if (instant) thumb.style.transition = 'none';
  thumb.style.opacity = '1';
  thumb.style.width = `${active.offsetWidth}px`;
  thumb.style.transform = `translateX(${active.offsetLeft}px)`;
  if (instant) {
    thumb.getBoundingClientRect();
    thumb.style.transition = '';
  }
}

function closePopover() {
  openPopoverType = null;
  renderPopover(null, null, appCtx);
}

/* Exact Dashboard v55 word-by-word heading reveal + stagger indices */
function decorateViewChoreography(main) {
  main.querySelectorAll('.phead__title').forEach((h) => {
    if (h.querySelector('.word')) return;
    const words = (h.textContent || '').trim().split(/\s+/);
    h.innerHTML = words
      .map((w, idx) => `<span class="word" style="--i:${idx}">${escapeHtml(w)}</span>`)
      .join(' ');
  });

  main.querySelectorAll('.card').forEach((card, idx) => {
    if (!card.style.getPropertyValue('--d')) {
      card.style.setProperty('--d', `${Math.min(idx, 8) * 65}ms`);
    }
  });
}

function renderTopbar(preserveThumbAnimation = false) {
  const header = document.getElementById('topbar');
  const user = store.currentUser;
  if (!header || !user) return;

  const s = store.state;
  const role = store.getRole(user);
  const unreadInbox = s.inbox.filter((t) => t.unread).length;
  const unreadNotifs = s.notifications.some((n) => n.unread);
  const allowedTabs = NAV_ITEMS.filter((item) => role.tabs.includes(item.id));

  const existingUser = header.dataset.userId;
  const existingUnread = header.dataset.unreadInbox;
  const existingNotif = header.dataset.unreadNotif;

  if (
    preserveThumbAnimation &&
    existingUser === user.id &&
    existingUnread === String(unreadInbox) &&
    existingNotif === String(unreadNotifs)
  ) {
    header.querySelectorAll('.nav__tab').forEach((t) => {
      t.classList.toggle('is-active', t.dataset.route === currentRoute);
    });
    header.querySelector('#btn-preferences')?.classList.toggle('is-active', currentRoute === 'settings' || openPopoverType === 'preferences');
    positionNavThumb(false);
    return;
  }

  header.dataset.userId = user.id;
  header.dataset.unreadInbox = String(unreadInbox);
  header.dataset.unreadNotif = String(unreadNotifs);

  header.innerHTML = `
    <!-- Left White Pill Nav Container (Logo + Tabs with Sliding Cyan Pill) -->
    <div class="topbar-nav-pill">
      <a class="brand" href="#/dashboard" data-nav="dashboard" aria-label="HospitIQ Home">
        <span class="brand__mark">${brandMark(19)}</span>
        <span class="brand__name">HospitIQ</span>
      </a>

      <nav class="nav" aria-label="Primary navigation">
        <div class="nav__rail" id="nav-rail">
          <div class="nav__thumb" id="nav-thumb" aria-hidden="true"></div>
          ${allowedTabs
            .map(
              (item) => `
            <a href="#/${item.id}" class="nav__tab ${currentRoute === item.id ? 'is-active' : ''}" data-route="${item.id}">
              <span>${item.label}</span>
              ${item.id === 'inbox' && unreadInbox > 0 ? `<span class="nav__badge">${unreadInbox}</span>` : ''}
            </a>
          `
            )
            .join('')}
        </div>
      </nav>
    </div>

    <!-- Right Utility Cluster (Search Pill, Alerts, Settings Cog, User Profile Pill) -->
    <div class="topbar-utils">
      <button class="search-trigger" id="btn-open-palette" title="Quick Search (⌘K)" aria-label="Search HospitIQ">
        ${icon('search', 16)}
        <span>Search</span>
        <span class="kbd">⌘K</span>
      </button>

      <button class="icon-btn ${openPopoverType === 'notifications' ? 'is-active' : ''}" id="btn-notifications" title="Hospital Alerts" aria-label="Notifications">
        ${icon('bell', 18)}
        ${unreadNotifs ? `<span class="icon-btn__dot" aria-hidden="true"></span>` : ''}
      </button>

      <button class="icon-btn ${currentRoute === 'settings' || openPopoverType === 'preferences' ? 'is-active' : ''}" id="btn-preferences" title="Settings &amp; Quick Configuration" aria-label="Settings">
        ${icon('settings', 18)}
      </button>

      <button class="profile-pill" id="btn-account" title="${escapeHtml(user.name)} (${role.label})" aria-label="Account menu">
        ${renderAvatar(user.name, user.avatarSeed)}
        <div class="profile-pill__text">
          <span class="profile-pill__name">${escapeHtml(user.name)}</span>
          <span class="profile-pill__sub">@${escapeHtml(user.username)} · ${role.label}</span>
        </div>
        <span style="color:var(--mute);display:grid">${icon('chevronDown', 15)}</span>
      </button>
    </div>
  `;

  header.querySelectorAll('[data-route]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(link.dataset.route);
    });
  });

  header.querySelector('[data-nav="dashboard"]')?.addEventListener('click', (e) => {
    e.preventDefault();
    navigate('dashboard');
  });

  header.querySelector('#btn-open-palette')?.addEventListener('click', () => {
    closePopover();
    openCommandPalette('', appCtx);
  });

  const bindPop = (selector, type) => {
    const btn = header.querySelector(selector);
    btn?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (openPopoverType === type) {
        closePopover();
      } else {
        openPopoverType = type;
        renderPopover(type, btn.getBoundingClientRect(), appCtx);
      }
    });
  };

  bindPop('#btn-notifications', 'notifications');
  bindPop('#btn-preferences', 'preferences');
  bindPop('#btn-account', 'account');

  requestAnimationFrame(() => positionNavThumb(true));
}

function renderBottomNav() {
  const nav = document.getElementById('bottom-nav');
  if (!nav || !store.currentUser) return;
  const role = store.getRole();
  const items = NAV_ITEMS.filter((i) => role.tabs.includes(i.id)).slice(0, 5);
  nav.innerHTML = items
    .map(
      (it) => `
    <button class="bnav-item ${currentRoute === it.id ? 'is-active' : ''}" data-bnav="${it.id}">
      ${icon(it.icon, 18)}
      <span>${it.label.split(' ')[0]}</span>
    </button>
  `
    )
    .join('');

  nav.querySelectorAll('[data-bnav]').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.bnav));
  });
}

function renderView(opts = {}) {
  const main = document.getElementById('main-content');
  if (!main || !store.currentUser) return;
  const freshVisit = !!opts.freshVisit;

  if (freshVisit) {
    clearTimeout(settleTimer);
    main.classList.remove('is-settled');
  }

  const view = VIEWS[currentRoute] || VIEWS.dashboard;
  main.innerHTML = view.render({ ...appCtx, freshVisit });
  decorateViewChoreography(main);

  main.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(el.dataset.nav);
    });
  });

  main.querySelectorAll('[data-open-modal]').forEach((el) => {
    el.addEventListener('click', () => openModal(el.dataset.openModal, {}, appCtx));
  });

  view.bind(main, { ...appCtx, freshVisit });

  activateChartAnimations(main, {
    immediate: !freshVisit && main.classList.contains('is-settled') && !opts.animateCharts,
  });

  if (freshVisit) {
    settleTimer = setTimeout(() => {
      main.classList.add('is-settled');
    }, 1150);
  }
}

function navigate(route, params = {}) {
  const role = store.getRole();
  if (route !== 'settings' && !role.tabs.includes(route)) {
    showToast(`Your ${role.label} account does not have access to that module.`, 'warn');
    route = 'dashboard';
  }
  if (!VIEWS[route]) route = 'dashboard';
  if (route === 'settings' && params.tab) setSettingsTab(params.tab);

  closePopover();
  const changed = currentRoute !== route;
  currentRoute = route;
  if (window.location.hash !== `#/${route}`) {
    window.history.replaceState(null, '', `#/${route}`);
  }

  renderTopbar(true);
  renderBottomNav();

  if (changed || params.tab) {
    const main = document.getElementById('main-content');
    const calm = store.state.settings.reduceMotion;
    clearTimeout(leaveTimer);

    if (main && !calm) {
      // Exact Dashboard v55 175ms blur-scale stage exit transition
      main.classList.add('is-leaving');
      leaveTimer = setTimeout(() => {
        main.classList.remove('is-leaving');
        renderView({ freshVisit: true });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 175);
    } else {
      renderView({ freshVisit: true });
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }
}

function signOut() {
  closePopover();
  document.getElementById('modal-root').innerHTML = '';
  document.getElementById('drawer-root').innerHTML = '';
  document.getElementById('palette-root').innerHTML = '';
  resetDashboardTransientUi();
  currentRoute = 'dashboard';
  window.history.replaceState(null, '', '#/dashboard');
  isMountedShell = false;
  store.logout();
  mountRoot();
  showToast('Signed out cleanly. Connect with any username & password.');
}

const appCtx = {
  navigate,
  rerender: (opts = {}) => renderView(opts),
  openPalette: (q) => openCommandPalette(q, appCtx),
  openModal: (type, payload) => openModal(type, payload, appCtx),
  openPatientDrawer: (id) => openPatientDrawer(id, appCtx),
  openReportDrawer: (id) => openReportDrawer(id, appCtx),
  closePopover,
  signOut,
  toast: showToast,
  confetti: launchConfetti,
};

function mountRoot() {
  const root = document.getElementById('app-root');
  if (!root) return;

  if (!store.currentUser) {
    isMountedShell = false;
    root.innerHTML = renderAuthScreen();
    bindAuthScreen(root, (event, user) => {
      if (event === 'signed-in') {
        currentRoute = 'dashboard';
        window.history.replaceState(null, '', '#/dashboard');
        mountRoot();
        showToast(`Connected as ${user.name} (${store.getRole(user).label})`, 'good');
      } else if (event === 'reset-toast') {
        mountRoot();
        showToast('Demo accounts & hospital data reset', 'good');
      } else {
        mountRoot();
      }
    });
    return;
  }

  if (!isMountedShell) {
    isMountedShell = true;
    currentRoute = parseHash();
    root.innerHTML = `
      <div class="shell-wrap">
        <div class="shell">
          <header class="topbar" id="topbar"></header>
          <main class="main" id="main-content"></main>
        </div>
      </div>
      <nav class="bottom-nav" id="bottom-nav" aria-label="Mobile navigation"></nav>
    `;
    renderTopbar(false);
    renderBottomNav();
    renderView({ freshVisit: true });
  }
}

function initTooltips() {
  tooltipEl = document.createElement('div');
  tooltipEl.className = 'chart-tooltip';
  tooltipEl.setAttribute('role', 'tooltip');
  document.body.appendChild(tooltipEl);

  document.addEventListener('pointerover', (e) => {
    const target = e.target.closest?.('[data-tip]');
    if (!target) return;
    tooltipEl.textContent = target.getAttribute('data-tip');
    tooltipEl.classList.add('is-visible');
  });

  document.addEventListener('pointermove', (e) => {
    if (!tooltipEl.classList.contains('is-visible')) return;
    tooltipEl.style.left = `${e.clientX}px`;
    tooltipEl.style.top = `${e.clientY}px`;
  });

  document.addEventListener('pointerout', (e) => {
    const target = e.target.closest?.('[data-tip]');
    if (!target) return;
    tooltipEl.classList.remove('is-visible');
  });
}

function initGlobalEvents() {
  window.addEventListener('hashchange', () => {
    if (!store.currentUser) return;
    const next = parseHash();
    if (next !== currentRoute) navigate(next);
  });

  window.addEventListener('resize', () => {
    positionNavThumb(true);
    if (openPopoverType) closePopover();
  });

  document.addEventListener('click', (e) => {
    if (openPopoverType && !e.target.closest('#popover-root') && !e.target.closest('.topbar-utils')) {
      closePopover();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!store.currentUser) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      closePopover();
      const palRoot = document.getElementById('palette-root');
      if (palRoot && palRoot.innerHTML) palRoot.innerHTML = '';
      else openCommandPalette('', appCtx);
      return;
    }

    if (e.key === 'Escape') {
      if (openPopoverType) {
        closePopover();
        return;
      }
      ['palette-root', 'modal-root', 'drawer-root'].forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.innerHTML) el.innerHTML = '';
      });
    }
  });
}

function boot() {
  initTooltips();
  initGlobalEvents();
  mountRoot();

  store.subscribe(() => {
    if (!store.currentUser) {
      if (isMountedShell) mountRoot();
      return;
    }
    if (!isMountedShell) {
      currentRoute = 'dashboard';
      window.history.replaceState(null, '', '#/dashboard');
      mountRoot();
      return;
    }
    renderTopbar(true);
    renderBottomNav();
    renderView({ freshVisit: false });
  });
}

boot();
