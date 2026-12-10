/* ==========================================================================
   Full-Page HospitIQ AI Assistant Workspace
   ========================================================================== */

import { formatAiHtml, generateAiResponse } from '../ai.js';
import { icon, renderAiOrb } from '../icons.js';
import { escapeHtml, store } from '../store.js';

export function renderAssistant() {
  const s = store.state;
  const user = store.currentUser;
  const history = s.aiHistory;

  const quickPrompts = [
    { title: 'AI Patient Forecast', sub: 'Predicts weekly patient admissions & care load', q: 'Run AI Patient Forecast for this week' },
    { title: 'Bed Utilization', sub: 'Optimizes ICU & Wing B room turnaround', q: 'Analyze Bed Utilization and cleaning queue' },
    { title: 'Doctor & Staff Availability', sub: 'Shows Manager, Supervisor, Leader & 6 Workers', q: 'Check Doctor and Staff Availability today' },
    { title: 'Critical Patient Alerts', sub: 'Summarizes urgent open alerts & owners', q: 'Show Critical Patient Alerts' },
    { title: 'Resource Forecast', sub: 'Pharmacy restock & transport scheduling', q: 'Run Resource Forecast for next 24 hours' },
    { title: 'Weekly Revenue Pulse', sub: 'Breaks down $1.31M revenue clusters', q: 'Summarize weekly hospital revenue and payments' },
  ];

  return `
    <div>
      <section class="phead">
        <div>
          <div class="phead__eyebrow">Live clinical intelligence connected to HospitIQ state</div>
          <h1 class="phead__title">HospitIQ AI Assistant</h1>
        </div>
        <div class="phead__actions">
          <span class="status-badge status-badge--accent">${icon('sparkle', 13)} ${escapeHtml(s.settings.aiMode)}</span>
        </div>
      </section>

      <div class="ai-workspace">
        <article class="card" style="--d:80ms;display:flex;flex-direction:column;gap:16px">
          <div class="ai-center" style="padding:10px 0 4px">
            <div class="ai-orb-wrap">${renderAiOrb(68)}</div>
            <h2 style="margin:0;font-size:20px;font-weight:800">
              Hello ${escapeHtml(user?.name || 'Admin')}, how can <span style="color:var(--accent)">HospitIQ AI</span> help?
            </h2>
            <p style="margin:4px 0 0;font-size:12.5px;color:var(--mute)">Ask about any patient, room status, revenue cluster, or staff member (e.g. Jamil, Mary, Millagros, Alondra, Hassami)</p>
          </div>

          <div class="ai-stream" id="full-ai-stream">
            ${
              history.length
                ? history
                    .map(
                      (ex) => `
                  <div class="chat-bubble chat-bubble--me" style="align-self:flex-end">
                    <div class="chat-bubble__meta">${escapeHtml(ex.user)} · ${escapeHtml(ex.time)}</div>
                    <div>${escapeHtml(ex.prompt)}</div>
                  </div>
                  <div class="chat-bubble" style="background:var(--accent-50);border-color:var(--accent-200)">
                    <div class="chat-bubble__meta" style="color:var(--accent-700)">HospitIQ AI · ${escapeHtml(ex.time)}</div>
                    <div>${formatAiHtml(ex.reply)}</div>
                  </div>
                `
                    )
                    .join('')
                : `<div style="padding:24px;text-align:center;color:var(--mute);background:var(--sunk);border-radius:16px">
                    No messages yet. Pick a clinical forecast prompt on the right or ask anything below.
                  </div>`
            }
          </div>

          <form class="ai-prompt-box" id="full-ai-form">
            <div class="ai-prompt-row">
              <span style="color:var(--accent);padding-top:4px">${icon('sparkle', 16)}</span>
              <textarea id="full-ai-input" rows="2" placeholder="Ask HospitIQ AI: e.g. 'What is Hassami Baga assigned to?' or 'Predict bed utilization'"></textarea>
            </div>
            <div class="ai-prompt-foot">
              <span style="font-size:11px;color:var(--mute)">Grounded in live hospital patients, rooms, schedules &amp; 9-person staff roster</span>
              <button type="submit" class="btn btn--sm btn--primary">${icon('send', 14)} Ask AI</button>
            </div>
          </form>
        </article>

        <aside style="display:flex;flex-direction:column;gap:var(--gap)">
          <article class="card" style="--d:150ms">
            <div class="card__head">
              <h2 class="card__title">Intelligent Playbooks</h2>
            </div>
            <div style="display:flex;flex-direction:column;gap:9px">
              ${quickPrompts
                .map(
                  (qp, idx) => `
                <button class="test-user-card" style="--i:${idx};padding:11px 12px" data-full-ai="${escapeHtml(qp.q)}">
                  <span class="ai-quick-card__icon" style="color:var(--accent)">${icon('sparkle', 15)}</span>
                  <div class="test-user-card__meta">
                    <strong>${escapeHtml(qp.title)}</strong>
                    <small>${escapeHtml(qp.sub)}</small>
                  </div>
                  ${icon('chevronRight', 14)}
                </button>
              `
                )
                .join('')}
            </div>
          </article>
        </aside>
      </div>
    </div>
  `;
}

export function bindAssistant(root) {
  const run = (text) => {
    const clean = String(text || '').trim();
    if (!clean) return;
    const reply = generateAiResponse(clean);
    store.pushAiExchange(clean, reply);
  };

  root.querySelector('#full-ai-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    run(root.querySelector('#full-ai-input')?.value);
  });

  root.querySelector('#full-ai-input')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      run(e.currentTarget.value);
    }
  });

  root.querySelectorAll('[data-full-ai]').forEach((btn) => {
    btn.addEventListener('click', () => run(btn.dataset.fullAi));
  });

  const stream = root.querySelector('#full-ai-stream');
  if (stream) stream.scrollTop = stream.scrollHeight;
}
