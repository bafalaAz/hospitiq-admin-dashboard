/* ==========================================================================
   HospitIQ AI Assistant Engine — Live Hospital State & Team Roster Reasoning
   ========================================================================== */

import { REVENUE_CLUSTERS } from './data.js';
import { formatMoney, store } from './store.js';

export function generateAiResponse(rawPrompt = '') {
  const q = String(rawPrompt || '').trim().toLowerCase();
  const s = store.state;
  const user = store.currentUser;
  const role = store.getRole(user);

  const openReports = s.reports.filter((r) => r.status !== 'Resolved');
  const activePatients = s.patients.filter((p) => p.status !== 'Completed');
  const availRooms = s.rooms.filter((r) => r.status === 'Available');
  const cleaningRooms = s.rooms.filter((r) => r.status === 'Cleaning Needed');
  const totalRev = REVENUE_CLUSTERS.reduce((sum, c) => sum + c.total, 0);
  const workers = s.users.filter((u) => u.roleId === 'worker');

  if (q.includes('forecast') || q.includes('patient') || q.includes('visit')) {
    return `**AI Patient Forecast (${s.settings.aiMode}):** Projected weekly visits are trending **+11.4% above baseline** (~${s.kpiBase.patients + s.patients.length + 28} patients by Sunday). Currently **${activePatients.length} active inpatient cases** require attention (including **${activePatients[0]?.name || 'Esther Lindholm'}** in ${activePatients[0]?.department || 'ICU'}). Recommend keeping **Alondra Ochoa** & **Shawn Pickens** prioritized on Wing B / Emergency intake.`;
  }

  if (q.includes('bed') || q.includes('room') || q.includes('utiliz') || q.includes('clean')) {
    return `**Bed Utilization Analysis:** **${availRooms.length} of ${s.rooms.length} suites** are immediately ready (${availRooms.map((r) => r.code).join(', ') || 'none'}). **${cleaningRooms.length} suite(s)** need turnaround (${cleaningRooms.map((r) => `${r.code} → ${r.assignee}`).join(', ') || 'all clear'}). Completing **Rm 302B** cleaning with **Hassami Baga** before 16:00 lifts Wing B capacity by **+22%**.`;
  }

  if (q.includes('critical') || q.includes('alert') || q.includes('report') || q.includes('urgent')) {
    const highList = openReports.slice(0, 3).map((r) => `• **${r.title}** (${r.location} · ${r.assignee})`).join('<br>');
    return `**Critical Operational Alerts (${openReports.length} open):**<br>${highList || 'All alerts resolved.'}<br>Escalation chain: **Millagros Correa** (Leader) → **Mary Luong** (Supervisor) → **Jamil Walai** (Manager).`;
  }

  if (q.includes('doctor') || q.includes('staff') || q.includes('team') || q.includes('availab') || q.includes('shift') || q.includes('schedule')) {
    return `**Staff & Clinical Availability (${s.users.length} active):**<br>• **Manager:** Jamil Walai · **Supervisor:** Mary Luong · **Leader:** Millagros Correa<br>• **Workers (${workers.length}):** ${workers.map((w) => w.name).join(', ')}.<br>Next live huddle: **${s.schedules[0]?.title}** (${s.schedules[0]?.time}) hosted by **${s.schedules[0]?.host}**.`;
  }

  if (q.includes('revenue') || q.includes('payment') || q.includes('billing') || q.includes('money')) {
    return `**Financial Pulse:** Combined weekly clusters total **${formatMoney(totalRev)}** ($140,473 Mon–Tue · $342,200 Wed–Fri · $830,451 Sat–Sun). Average patient billing across recent records is **${formatMoney(
      s.patients.reduce((a, p) => a + p.amount, 0) / Math.max(1, s.patients.length)
    )}**. ${role.id === 'worker' ? 'Note: Detailed billing approvals are managed by Jamil Walai & Mary Luong.' : 'All discharge receipts are ready for PDF export.'}`;
  }

  if (q.includes('resource')) {
    return `**Resource Forecast (Next 24h):** Pharmacy Cart C restock (**Joy Ronquillo**) is top supply priority, followed by MRI-2 transport queue (**Arthur Ganzon**) and sterile suite turnaround (**Hassami Baga**). Optimal staffing balance holds at **96% SLA readiness** under **Mary Luong** & **Millagros Correa**.`;
  }

  // Check if user mentioned any specific staff member by first or last name
  const mentioned = s.users.find((u) => {
    const parts = u.name.toLowerCase().split(/\s+/);
    return parts.some((p) => p.length > 2 && q.includes(p));
  });
  if (mentioned) {
    const myPats = s.patients.filter((p) => p.assignee === mentioned.name);
    const myReps = openReports.filter((r) => r.assignee === mentioned.name);
    const myRooms = s.rooms.filter((r) => r.assignee === mentioned.name);
    return `**Staff Snapshot — ${mentioned.name}** (${store.getRole(mentioned).label} · ${mentioned.department}):<br>• **Shift:** ${mentioned.shift}<br>• **Assigned Patients:** ${myPats.length} (${myPats.map((p) => p.name).join(', ') || 'Oversight'})<br>• **Assigned Rooms:** ${myRooms.map((r) => `${r.code} (${r.status})`).join(', ') || 'All wings'}<br>• **Open Alerts:** ${myReps.length ? myReps.map((r) => r.title).join(', ') : '0 open alerts'}.`;
  }

  return `**HospitIQ Live Summary for ${user?.name || 'Team'} (${role.label}):** Currently tracking **${s.kpiBase.patients + s.patients.length} patients**, **${openReports.length} open operational alerts**, **${availRooms.length} ready rooms**, and **${s.schedules.length} upcoming clinical schedules**. Try asking about **Bed Utilization**, **Critical Alerts**, **Revenue**, or any teammate (e.g. *Hassami Baga*, *Alondra Ochoa*, *Mary Luong*).`;
}

export function formatAiHtml(md = '') {
  return md
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/&lt;br&gt;/g, '<br>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');
}
