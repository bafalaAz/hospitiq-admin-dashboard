/* ==========================================================================
   My Inbox View — Hospital Shift Handover & Internal Team Communications
   ========================================================================== */

import { icon, renderAvatar } from '../icons.js';
import { escapeHtml, store } from '../store.js';

const ui = {
  activeThreadId: 'msg-1',
};

export function renderInbox() {
  const s = store.state;
  const user = store.currentUser;
  const threads = s.inbox;
  const active = threads.find((t) => t.id === ui.activeThreadId) || threads[0];

  return `
    <div>
      <section class="phead">
        <div>
          <div class="phead__eyebrow">Encrypted clinical coordination &amp; shift handover inbox</div>
          <h1 class="phead__title">My Inbox</h1>
        </div>
        <div class="phead__actions">
          <button class="btn btn--primary btn--shine" data-open-modal="compose-message">${icon('plus', 15)} Compose Message</button>
        </div>
      </section>

      <div class="inbox-layout">
        <article class="card" style="--d:80ms">
          <div class="card__head">
            <h2 class="card__title">Threads (${threads.length})</h2>
            <span class="status-badge status-badge--accent">${threads.filter((t) => t.unread).length} Unread</span>
          </div>
          <div class="inbox-list">
            ${threads
              .map((t, idx) => {
                const isAct = active && t.id === active.id;
                return `
                  <button class="inbox-item ${isAct ? 'is-active' : ''}" style="--i:${idx}" data-pick-thread="${t.id}">
                    ${renderAvatar(t.from, idx + 1, 'avatar--sm')}
                    <div style="min-width:0;flex:1">
                      <div style="display:flex;justify-content:space-between;gap:6px;align-items:center">
                        <strong style="font-size:12.8px">${escapeHtml(t.from)}</strong>
                        <span style="font-size:10.5px;color:var(--mute)">${escapeHtml(t.time)}</span>
                      </div>
                      <div style="font-size:12px;font-weight:700;color:var(--ink);margin:2px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(t.subject)}</div>
                      <div style="font-size:11px;color:var(--mute);display:flex;align-items:center;gap:6px">
                        <span>To: ${escapeHtml(t.to)}</span>
                        ${t.unread ? `<span style="width:7px;height:7px;border-radius:50%;background:var(--accent);display:inline-block"></span>` : ''}
                      </div>
                    </div>
                  </button>
                `;
              })
              .join('')}
          </div>
        </article>

        <article class="card inbox-thread" style="--d:150ms">
          ${
            active
              ? `
            <div>
              <div class="card__head" style="padding-bottom:12px;border-bottom:1px solid var(--line)">
                <div>
                  <h2 class="card__title">${escapeHtml(active.subject)}</h2>
                  <p class="card__sub">From ${escapeHtml(active.from)} (${escapeHtml(active.fromRole)}) → ${escapeHtml(active.to)}</p>
                </div>
                <span class="status-badge ${active.priority === 'High' ? 'status-badge--bad' : 'status-badge--neutral'}">${escapeHtml(active.priority)}</span>
              </div>

              <div class="chat-bubbles" id="inbox-chat-scroll">
                ${active.messages
                  .map((m) => {
                    const isMe = m.sender === user?.name;
                    return `
                      <div class="chat-bubble ${isMe ? 'chat-bubble--me' : ''}">
                        <div class="chat-bubble__meta">${escapeHtml(m.sender)} · ${escapeHtml(m.time)}</div>
                        <div>${escapeHtml(m.text)}</div>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            </div>

            <form id="inbox-reply-form" style="display:flex;gap:8px;padding-top:12px;border-top:1px solid var(--line)">
              <input id="inbox-reply-input" style="flex:1;height:42px;padding:0 14px;border-radius:12px;border:1px solid var(--line-strong);background:var(--sunk);outline:none" placeholder="Reply as ${escapeHtml(user?.name || 'Staff')}..." required />
              <button type="submit" class="btn btn--primary">${icon('send', 15)} Send</button>
            </form>
          `
              : `<div style="padding:40px;text-align:center;color:var(--mute)">Select a thread to read messages.</div>`
          }
        </article>
      </div>
    </div>
  `;
}

export function bindInbox(root, ctx) {
  root.querySelectorAll('[data-pick-thread]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.activeThreadId = btn.dataset.pickThread;
      store.markThreadRead(ui.activeThreadId);
      ctx.rerender();
    });
  });

  root.querySelector('#inbox-reply-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = root.querySelector('#inbox-reply-input');
    const text = input?.value?.trim();
    if (!text) return;
    store.sendInboxMessage(ui.activeThreadId, text);
    ctx.toast('Reply sent to team thread', 'good');
  });
}
