/* ==========================================================================
   HospitIQ Reactive State Store, Auth Guard, RBAC & CSV Export
   ========================================================================== */

import {
  DEMO_PASSWORD,
  INITIAL_AUDIT_LOG,
  INITIAL_INBOX,
  INITIAL_NOTIFICATIONS,
  INITIAL_PATIENTS,
  INITIAL_REPORTS,
  INITIAL_ROOMS,
  INITIAL_SCHEDULES,
  INITIAL_USERS,
  ROLES,
} from './data.js';

const STORAGE_KEY = 'hospitiq_admin_state_v1';

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatMoney(num = 0) {
  return '$' + Math.round(Number(num) || 0).toLocaleString('en-US');
}

function buildDefaultState() {
  return {
    users: structuredClone(INITIAL_USERS),
    currentUserId: null, // Must sign in with username & password first!
    patients: structuredClone(INITIAL_PATIENTS),
    reports: structuredClone(INITIAL_REPORTS),
    schedules: structuredClone(INITIAL_SCHEDULES),
    rooms: structuredClone(INITIAL_ROOMS),
    inbox: structuredClone(INITIAL_INBOX),
    notifications: structuredClone(INITIAL_NOTIFICATIONS),
    auditLog: structuredClone(INITIAL_AUDIT_LOG),
    aiHistory: [],
    kpiBase: {
      patients: 228, // + patients.length => 234 (exact Dribbble KPI!)
      doctors: 225, // + users.length => 234
      appointments: 230, // + schedules.length => 234
    },
    settings: {
      theme: 'light',
      accent: 'cyan',
      density: 'comfortable',
      reduceMotion: false,
      aiMode: 'HospitIQ Clinical',
      hospitalName: 'HospitIQ Medical Center',
    },
  };
}

class HospitIQStore {
  constructor() {
    this.listeners = new Set();
    this.state = this.load();
    this.applyAppearance();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return buildDefaultState();
      const parsed = JSON.parse(raw);
      const defaults = buildDefaultState();
      return {
        ...defaults,
        ...parsed,
        settings: { ...defaults.settings, ...(parsed.settings || {}) },
        kpiBase: { ...defaults.kpiBase, ...(parsed.kpiBase || {}) },
      };
    } catch {
      return buildDefaultState();
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      /* ignore quota errors */
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    this.save();
    this.applyAppearance();
    this.listeners.forEach((fn) => fn(this.state));
  }

  applyAppearance() {
    const html = document.documentElement;
    const { theme, accent, density, reduceMotion } = this.state.settings;
    html.setAttribute('data-theme', theme || 'light');
    html.setAttribute('data-accent', accent || 'cyan');
    html.setAttribute('data-density', density || 'comfortable');
    html.setAttribute('data-calm', reduceMotion ? 'true' : 'false');
  }

  get currentUser() {
    if (!this.state.currentUserId) return null;
    return this.state.users.find((u) => u.id === this.state.currentUserId) || null;
  }

  getRole(user = this.currentUser) {
    return ROLES[user?.roleId] || ROLES.worker;
  }

  hasPerm(perm, user = this.currentUser) {
    if (!user) return false;
    return this.getRole(user).perms.includes(perm);
  }

  logAudit(action, actorUser = this.currentUser) {
    const actor = actorUser?.name || 'System';
    const role = this.getRole(actorUser)?.label || 'System';
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    this.state.auditLog.unshift({
      id: `aud-${Date.now()}`,
      actor,
      role,
      action,
      time: `Today · ${hh}:${mm}`,
    });
    if (this.state.auditLog.length > 40) this.state.auditLog.length = 40;
  }

  /* ---- Authentication (Username & Password) ---- */
  login(identifier, password) {
    const cleanId = String(identifier || '').trim().toLowerCase();
    const cleanPass = String(password || '');
    if (!cleanId || !cleanPass) {
      return { ok: false, error: 'Please enter both username and password.' };
    }
    const user = this.state.users.find(
      (u) =>
        u.username.toLowerCase() === cleanId ||
        u.email.toLowerCase() === cleanId ||
        u.name.toLowerCase() === cleanId
    );
    if (!user || user.password !== cleanPass) {
      return { ok: false, error: 'Invalid username or password. Check the test directory below.' };
    }
    this.state.currentUserId = user.id;
    this.logAudit(`Signed in as ${user.username} (${this.getRole(user).label})`, user);
    this.emit();
    return { ok: true, user };
  }

  logout() {
    if (this.currentUser) {
      this.logAudit(`Signed out (${this.currentUser.username})`, this.currentUser);
    }
    this.state.currentUserId = null;
    this.emit();
  }

  registerUser({ name, username, password, roleId, department, title }) {
    const cleanUser = String(username || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, '');
    if (!name?.trim() || !cleanUser) {
      return { ok: false, error: 'Full name and a valid username are required.' };
    }
    if (!password || password.length < 4) {
      return { ok: false, error: 'Password must be at least 4 characters.' };
    }
    if (this.state.users.some((u) => u.username.toLowerCase() === cleanUser)) {
      return { ok: false, error: `Username "${cleanUser}" is already taken.` };
    }
    const safeRole = ROLES[roleId] ? roleId : 'worker';
    const newUser = {
      id: `usr-${Date.now()}`,
      username: cleanUser,
      password,
      name: name.trim(),
      email: `${cleanUser}@hospitiq.org`,
      roleId: safeRole,
      title: title?.trim() || `${ROLES[safeRole].label} · Clinical Ops`,
      department: department?.trim() || 'General Care',
      shift: 'Day Shift · 07:00–15:30',
      phone: '+1 (555) 201-4499',
      status: 'On Duty',
      avatarSeed: this.state.users.length % 9,
    };
    this.state.users.push(newUser);
    this.logAudit(`Provisioned new ${ROLES[safeRole].label} account: ${newUser.name} (@${cleanUser})`, this.currentUser || newUser);
    this.emit();
    return { ok: true, user: newUser };
  }

  updateUserRole(userId, nextRoleId) {
    if (!this.hasPerm('manageUsers')) return false;
    const u = this.state.users.find((x) => x.id === userId);
    if (!u || !ROLES[nextRoleId]) return false;
    const oldRole = ROLES[u.roleId]?.label;
    u.roleId = nextRoleId;
    this.logAudit(`Changed ${u.name}'s role from ${oldRole} to ${ROLES[nextRoleId].label}`);
    this.emit();
    return true;
  }

  updateMyProfile({ name, title, department, password }) {
    const u = this.currentUser;
    if (!u) return;
    if (name?.trim()) u.name = name.trim();
    if (title?.trim()) u.title = title.trim();
    if (department?.trim()) u.department = department.trim();
    if (password && password.length >= 4) u.password = password;
    this.logAudit(`Updated account profile & credentials (${u.username})`);
    this.emit();
  }

  /* ---- Live Hospital CRUD ---- */
  admitPatient({ name, department, assignee, physician, amount, insurance, status, notes }) {
    const num = 4027 + this.state.patients.length;
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const cleanStatus = status || 'In Progress';
    const pat = {
      id: `PAT-${num}`,
      date: today,
      name: name.trim(),
      handle: `MRN-88${Math.floor(420 + Math.random() * 550)} · New Intake`,
      department: department || 'Cardiology · Wing B',
      ward: (department || 'Cardiology').split('·')[0].trim(),
      assignee: assignee || 'Alondra Ochoa',
      physician: physician || 'Dr. Elena Rostova',
      status: cleanStatus,
      progress: cleanStatus === 'Completed' ? 100 : cleanStatus === 'Pending' ? 30 : 58,
      amount: Number(amount) || 2450,
      insurance: insurance || 'BlueCross PPO',
      notes: notes || 'Admitted through HospitIQ dashboard.',
      avatarSeed: this.state.patients.length % 9,
    };
    this.state.patients.unshift(pat);
    this.logAudit(`Admitted patient ${pat.name} (${pat.id}) assigned to ${pat.assignee}`);
    this.emit();
    return pat;
  }

  updatePatientStatus(patientId, nextStatus) {
    const p = this.state.patients.find((x) => x.id === patientId);
    if (!p) return null;
    p.status = nextStatus;
    p.progress = nextStatus === 'Completed' ? 100 : nextStatus === 'In Progress' ? 60 : 30;
    this.logAudit(`Updated patient ${p.name} (${p.id}) status to ${nextStatus}`);
    this.emit();
    return p;
  }

  addSchedule({ title, time, day, slot, department, host, attendees, type }) {
    const sch = {
      id: `sch-${Date.now()}`,
      title: title.trim(),
      time: time || '02:00 pm - 03:00 pm',
      day: day || 'Wed',
      slot: slot || '14:00',
      department: department || 'Cardiology · Wing B',
      host: host || this.currentUser?.name || 'Mary Luong',
      attendees: attendees?.length ? attendees : [this.currentUser?.name || 'Mary Luong', 'Millagros Correa'],
      roomLink: `hospitiq.meet/${Date.now().toString(36)}`,
      type: type || 'Clinical Rounds',
      status: 'Scheduled',
    };
    this.state.schedules.unshift(sch);
    this.logAudit(`Scheduled "${sch.title}" (${sch.day} ${sch.time})`);
    this.emit();
    return sch;
  }

  addReport({ title, location, assignee, priority, notes }) {
    const rep = {
      id: `rep-${Date.now()}`,
      title: title.trim(),
      time: 'Just now',
      location: location || 'Wing B',
      assignee: assignee || 'Hassami Baga',
      priority: priority || 'High',
      status: 'Open',
      notes: notes || 'Created via HospitIQ Operations.',
    };
    this.state.reports.unshift(rep);
    this.state.notifications.unshift({
      id: `ntf-${Date.now()}`,
      title: `${rep.title} (${rep.location})`,
      meta: `Assigned to ${rep.assignee} · Just now`,
      unread: true,
      route: 'dashboard',
    });
    this.logAudit(`Created alert "${rep.title}" assigned to ${rep.assignee}`);
    this.emit();
    return rep;
  }

  toggleReportStatus(reportId) {
    const rep = this.state.reports.find((r) => r.id === reportId);
    if (!rep) return null;
    rep.status = rep.status === 'Resolved' ? 'Open' : 'Resolved';
    this.logAudit(`Marked report "${rep.title}" as ${rep.status}`);
    this.emit();
    return rep;
  }

  reassignReport(reportId, assignee) {
    const rep = this.state.reports.find((r) => r.id === reportId);
    if (!rep) return null;
    rep.assignee = assignee;
    this.logAudit(`Reassigned "${rep.title}" to ${assignee}`);
    this.emit();
    return rep;
  }

  updateRoomStatus(roomId, status, assignee) {
    const rm = this.state.rooms.find((r) => r.id === roomId);
    if (!rm) return null;
    if (status) {
      rm.status = status;
      rm.occupancy = status === 'Occupied' ? 100 : status === 'Available' ? 0 : status === 'Cleaning Needed' ? 15 : 40;
      if (status === 'Available') rm.patient = 'Ready for intake';
    }
    if (assignee) rm.assignee = assignee;
    this.logAudit(`Updated ${rm.code} → ${rm.status} (Assignee: ${rm.assignee})`);
    this.emit();
    return rm;
  }

  sendInboxMessage(threadId, text) {
    const thread = this.state.inbox.find((t) => t.id === threadId);
    if (!thread || !text?.trim()) return;
    const now = new Date();
    const tStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    thread.messages.push({
      sender: this.currentUser?.name || 'Staff',
      time: tStr,
      text: text.trim(),
    });
    thread.time = 'Just now';
    thread.unread = false;
    this.emit();
  }

  createInboxThread({ to, subject, body, priority }) {
    const thread = {
      id: `msg-${Date.now()}`,
      from: this.currentUser?.name || 'Staff',
      fromRole: this.getRole().label,
      to: to || 'All Team',
      subject: subject.trim(),
      time: 'Just now',
      unread: false,
      priority: priority || 'Normal',
      messages: [
        {
          sender: this.currentUser?.name || 'Staff',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          text: body.trim(),
        },
      ],
    };
    this.state.inbox.unshift(thread);
    this.logAudit(`Sent message "${thread.subject}" to ${thread.to}`);
    this.emit();
    return thread;
  }

  markThreadRead(threadId) {
    const t = this.state.inbox.find((x) => x.id === threadId);
    if (t && t.unread) {
      t.unread = false;
      this.emit();
    }
  }

  markNotificationsRead() {
    let changed = false;
    this.state.notifications.forEach((n) => {
      if (n.unread) {
        n.unread = false;
        changed = true;
      }
    });
    if (changed) this.emit();
  }

  pushAiExchange(prompt, reply) {
    this.state.aiHistory.push({
      id: `ai-${Date.now()}`,
      prompt,
      reply,
      user: this.currentUser?.name || 'Staff',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    if (this.state.aiHistory.length > 25) this.state.aiHistory.shift();
    this.emit();
  }

  updateSettings(patch) {
    this.state.settings = { ...this.state.settings, ...patch };
    this.emit();
  }

  resetDemo() {
    const prevUserId = this.state.currentUserId;
    this.state = buildDefaultState();
    this.state.currentUserId = prevUserId && this.state.users.some((u) => u.id === prevUserId) ? prevUserId : null;
    this.emit();
  }

  exportPatientsCsv(list = this.state.patients) {
    const header = ['Patient ID', 'Date', 'Patient Name', 'MRN/Room', 'Department', 'Assigned Staff', 'Physician', 'Status', 'Billing ($)', 'Insurance'];
    const rows = list.map((p) => [
      p.id,
      p.date,
      p.name,
      p.handle,
      p.department,
      p.assignee,
      p.physician,
      p.status,
      p.amount,
      p.insurance,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hospitiq-operations-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    this.logAudit(`Exported CSV report (${list.length} patient records)`);
    this.save();
  }
}

export const store = new HospitIQStore();
export { DEMO_PASSWORD };
