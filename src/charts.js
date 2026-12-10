/* ==========================================================================
   HospitIQ Hand-Drawn SVG & CSS Chart Engine (Zero Third-Party Libraries)
   Exact Dribbble Visuals + Dashboard v55 Double-rAF Draw-In Choreography
   ========================================================================== */

import { escapeHtml, formatMoney, store } from './store.js';

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

/* Activate all SVG & CSS chart draw-in transitions (Exact Dashboard v55) */
export function activateChartAnimations(root, { immediate = false } = {}) {
  if (!root) return;
  const calm = immediate || store.state.settings.reduceMotion;

  const apply = () => {
    root.querySelectorAll('[data-anim-chart]').forEach((el) => {
      el.setAttribute('data-on', 'true');
      el.querySelectorAll('[data-target-offset]').forEach((node) => {
        node.style.strokeDashoffset = node.getAttribute('data-target-offset');
      });
      el.querySelectorAll('[data-target-dasharray]').forEach((node) => {
        node.style.strokeDasharray = node.getAttribute('data-target-dasharray');
      });
    });

    root.querySelectorAll('[data-anim-bars]').forEach((el) => {
      el.setAttribute('data-grown', 'true');
    });
  };

  if (calm) {
    const els = Array.from(root.querySelectorAll('[data-anim-chart], [data-anim-bars]'));
    els.forEach((el) => el.classList.add('is-instant'));
    apply();
    if (!store.state.settings.reduceMotion) {
      root.getBoundingClientRect();
      els.forEach((el) => el.classList.remove('is-instant'));
    }
    return;
  }

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      apply();
    });
  });
}

/* KPI 1 Micro-Chart: Horizontal Row of Vertical Ticks (Total Patient) */
export function renderPatientTicksSvg(activeCount = 17, total = 28) {
  const ticks = Array.from({ length: total }, (_, idx) => {
    const x = idx * 4.6 + 1;
    const isCyan = idx < activeCount;
    const fill = isCyan ? 'var(--accent)' : 'var(--bar-muted)';
    return `<rect class="kpi-tick" style="--i:${idx}" x="${x.toFixed(1)}" y="3" width="2.2" height="22" rx="1.1" fill="${fill}" />`;
  }).join('');

  return `
    <svg data-anim-bars data-grown="false" viewBox="0 0 ${Math.ceil(total * 4.6 + 2)} 28" width="132" height="28" aria-hidden="true">
      ${ticks}
    </svg>
  `;
}

/* KPI 2 Micro-Chart: Dotted Matrix Equalizer (Total Doctor / Staff) */
export function renderDoctorMatrixSvg() {
  const heights = [1, 1, 2, 1, 3, 2, 5, 4, 2, 3, 1, 1];
  const dots = [];
  heights.forEach((h, cIdx) => {
    for (let r = 0; r < h; r++) {
      const x = cIdx * 10 + 4;
      const y = 26 - r * 5.2;
      const isPeak = cIdx === 6 || cIdx === 7;
      const fill = isPeak ? 'var(--accent)' : r === 0 ? 'var(--accent-200)' : 'var(--accent-sky)';
      dots.push(
        `<rect class="eq-dot" style="--c:${cIdx};--r:${r}" x="${x}" y="${y.toFixed(1)}" width="4.4" height="3.6" rx="1.2" fill="${fill}" />`
      );
    }
  });

  return `
    <svg data-anim-bars data-grown="false" viewBox="0 0 126 32" width="126" height="32" aria-hidden="true">
      ${dots.join('')}
    </svg>
  `;
}

/* KPI 3 Micro-Chart: Cyan + Obsidian Block + Pale Tick Strip (Book Appointment) */
export function renderAppointmentStripSvg() {
  const grayTicks = Array.from({ length: 18 }, (_, i) => {
    const x = 36 + i * 4.8;
    return `<rect class="seg-tick" style="--i:${i + 4}" x="${x.toFixed(1)}" y="4" width="2" height="20" rx="1" fill="var(--bar-muted)" />`;
  }).join('');

  return `
    <svg data-anim-bars data-grown="false" viewBox="0 0 126 28" width="126" height="28" aria-hidden="true">
      <rect class="seg-tick" style="--i:0" x="2" y="4" width="11" height="20" rx="3" fill="var(--accent)" />
      <rect class="seg-tick" style="--i:1" x="15.5" y="4" width="6.5" height="20" rx="2.5" fill="var(--dark)" />
      <rect class="seg-tick" style="--i:2" x="28" y="4" width="2.4" height="20" rx="1.2" fill="var(--accent)" />
      ${grayTicks}
    </svg>
  `;
}

/* Dashboard Chart 1: Patient Statistics Capsule-Track Diagonal-Striped Bar Chart */
export function renderPatientStatsChart(data, activeIdx = 2) {
  const axisMax = 600;
  const ticks = [600, 500, 400, 300, 200, 100, 0];

  const cols = data
    .map((item, idx) => {
      const hPct = Math.max(12, Math.min(100, Math.round((item.value / axisMax) * 100)));
      const trackPct = Math.max(hPct + 14, Math.min(100, Math.round((item.track / axisMax) * 100)));
      return `
        <div
          class="pstat-col ${idx === activeIdx ? 'is-active' : ''}"
          data-pstat-bar="${idx}"
          role="button"
          tabindex="0"
          aria-label="${item.label}: ${item.value} patients"
        >
          <div class="pstat-col__stage">
            <div class="pstat-col__track" style="height:${trackPct}%">
              <div class="pstat-col__fill" style="--h:${Math.round((item.value / item.track) * 100)}%; --i:${idx}">
                <span class="pstat-col__muted" aria-hidden="true"></span>
                <span class="pstat-col__striped" aria-hidden="true"></span>
                <span class="pstat-col__tip">${item.value} pts</span>
              </div>
            </div>
          </div>
          <span class="pstat-col__label">${escapeHtml(item.label)}</span>
        </div>
      `;
    })
    .join('');

  return `
    <div class="pstat-chart" data-anim-bars data-grown="false">
      <div class="pstat-yaxis">
        ${ticks.map((t) => `<span>${t}</span>`).join('')}
      </div>
      <div class="pstat-plot">
        <div class="pstat-grid">
          ${ticks.map(() => `<div class="pstat-gridline"></div>`).join('')}
        </div>
        <div class="pstat-bars">${cols}</div>
      </div>
    </div>
  `;
}

/* Dashboard Chart 2: Total Revenue Stepped 3-Layer Stacked Bar + Pale Cyan Connector Ribbons */
export function renderTotalRevenueChart(clusters, hidden = {}) {
  const width = 460;
  const height = 212;
  const baseY = 184;
  const maxTotal = Math.max(
    ...clusters.map(
      (c) => (hidden.income ? 0 : c.income) + (hidden.expense ? 0 : c.expense) + (hidden.other ? 0 : c.other)
    ),
    100000
  );
  const maxBarH = 132;
  const barW = 84;
  const positions = [26, 186, 346];
  const gap = 3.5;

  const rects = clusters.map((c, idx) => {
    const inc = hidden.income ? 0 : c.income;
    const exp = hidden.expense ? 0 : c.expense;
    const oth = hidden.other ? 0 : c.other;
    const sum = inc + exp + oth;
    const scale = maxBarH / maxTotal;

    const hInc = inc > 0 ? Math.max(11, inc * scale) : 0;
    const hExp = exp > 0 ? Math.max(9, exp * scale) : 0;
    const hOth = oth > 0 ? Math.max(8, oth * scale) : 0;

    const yInc = baseY - hInc;
    const yExp = yInc - (hInc > 0 && hExp > 0 ? gap : 0) - hExp;
    const yOth = yExp - ((hInc > 0 || hExp > 0) && hOth > 0 ? gap : 0) - hOth;
    const topY = Math.min(hOth ? yOth : baseY, hExp ? yExp : baseY, hInc ? yInc : baseY);

    return {
      idx,
      x: positions[idx],
      sum,
      c,
      inc: { y: yInc, h: hInc, val: inc },
      exp: { y: yExp, h: hExp, val: exp },
      oth: { y: yOth, h: hOth, val: oth },
      topY,
    };
  });

  // Translucent cyan connector ribbons between adjacent clusters (matches Dribbble shot!)
  const ribbons = [];
  for (let i = 0; i < rects.length - 1; i++) {
    const a = rects[i];
    const b = rects[i + 1];
    const x1 = a.x + barW + 3;
    const x2 = b.x - 3;

    if (a.inc.h > 0 && b.inc.h > 0) {
      ribbons.push(
        `<polygon class="rev-ribbon" points="${x1},${a.inc.y + 2} ${x2},${b.inc.y + 2} ${x2},${baseY} ${x1},${baseY}" fill="var(--accent-deep)" fill-opacity="0.16" />`
      );
    }
    if (a.exp.h > 0 && b.exp.h > 0) {
      ribbons.push(
        `<polygon class="rev-ribbon" points="${x1},${a.exp.y + 2} ${x2},${b.exp.y + 2} ${x2},${b.exp.y + b.exp.h} ${x1},${a.exp.y + a.exp.h}" fill="var(--accent-sky)" fill-opacity="0.16" />`
      );
    }
    if (a.oth.h > 0 && b.oth.h > 0) {
      ribbons.push(
        `<polygon class="rev-ribbon" points="${x1},${a.oth.y + 2} ${x2},${b.oth.y + 2} ${x2},${b.oth.y + b.oth.h} ${x1},${a.oth.y + a.oth.h}" fill="var(--accent-ice)" fill-opacity="0.32" />`
      );
    }
  }

  const barsSvg = rects
    .map((r) => {
      const segs = [];
      if (r.inc.h > 0) {
        segs.push(
          `<rect class="rev-seg" style="--g:${r.idx};--s:0" x="${r.x}" y="${r.inc.y.toFixed(1)}" width="${barW}" height="${r.inc.h.toFixed(1)}" rx="7" fill="var(--accent-deep)" data-tip="${r.c.days.join('–')} Income: ${formatMoney(r.inc.val)}" />`
        );
      }
      if (r.exp.h > 0) {
        segs.push(
          `<rect class="rev-seg" style="--g:${r.idx};--s:1" x="${r.x}" y="${r.exp.y.toFixed(1)}" width="${barW}" height="${r.exp.h.toFixed(1)}" rx="7" fill="var(--accent-sky)" data-tip="${r.c.days.join('–')} Expense: ${formatMoney(r.exp.val)}" />`
        );
      }
      if (r.oth.h > 0) {
        segs.push(
          `<rect class="rev-seg" style="--g:${r.idx};--s:2" x="${r.x}" y="${r.oth.y.toFixed(1)}" width="${barW}" height="${r.oth.h.toFixed(1)}" rx="6" fill="var(--accent-ice)" data-tip="${r.c.days.join('–')} Other: ${formatMoney(r.oth.val)}" />`
        );
      }
      return `
        ${segs.join('')}
        <text class="rev-total-label" style="--g:${r.idx}" x="${r.x + 2}" y="${Math.max(16, r.topY - 10).toFixed(1)}" fill="var(--ink)" font-size="13.5" font-weight="700">${formatMoney(r.sum)}</text>
      `;
    })
    .join('');

  const days = [
    { lbl: 'Mon', x: 38 },
    { lbl: 'Tue', x: 100 },
    { lbl: 'Wed', x: 162 },
    { lbl: 'Thu', x: 228 },
    { lbl: 'Fri', x: 294 },
    { lbl: 'Sat', x: 360 },
    { lbl: 'Sun', x: 424 },
  ];

  return `
    <svg class="svg-interactive" data-anim-bars data-grown="false" viewBox="0 0 ${width} ${height}" width="100%" height="200" preserveAspectRatio="xMidYMid meet" aria-label="Total hospital revenue by weekday cluster">
      <line x1="12" y1="${baseY}" x2="${width - 12}" y2="${baseY}" stroke="var(--line-soft)" stroke-width="1" />
      ${ribbons.join('')}
      ${barsSvg}
      ${days
        .map(
          (d) =>
            `<text x="${d.x}" y="${height - 6}" text-anchor="middle" fill="var(--mute)" font-size="11" font-weight="500">${d.lbl}</text>`
        )
        .join('')}
    </svg>
  `;
}

/* Secondary Chart 1: Semi-Circular Bed Occupancy Gauge (Room View — v55 Gauge) */
export function renderOccupancyGauge(pct = 74) {
  const clamped = Math.max(8, Math.min(98, pct));
  const r = 70;
  const arcLen = Math.PI * r;
  const targetOffset = (arcLen * (1 - clamped / 100)).toFixed(2);
  const pointerAngle = (-90 + 180 * (clamped / 100)).toFixed(1);
  const uid = `occ-${Math.random().toString(36).slice(2, 7)}`;

  return `
    <svg class="svg-interactive" data-anim-chart="gauge" data-on="false" viewBox="0 0 180 106" width="190" height="112" aria-label="Hospital bed occupancy ${clamped}%">
      <defs>
        <linearGradient id="${uid}" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="var(--accent-ice)" />
          <stop offset="55%" stop-color="var(--accent)" />
          <stop offset="100%" stop-color="var(--accent-deep)" />
        </linearGradient>
      </defs>
      <path d="M 20 90 A 70 70 0 0 1 160 90" fill="none" stroke="var(--track)" stroke-width="15" stroke-linecap="round" />
      <path class="gauge__fill" d="M 20 90 A 70 70 0 0 1 160 90" fill="none" stroke="url(#${uid})" stroke-width="15" stroke-linecap="round"
        stroke-dasharray="${arcLen.toFixed(2)}"
        stroke-dashoffset="${arcLen.toFixed(2)}"
        data-target-offset="${targetOffset}"
        data-tip="Hospital Bed Utilization: ${clamped}%" />
      <g class="gauge__pointer" style="--a:${pointerAngle}deg">
        <path d="M 90 50 L 96 70 L 90 66 L 84 70 Z" fill="var(--ink)" />
      </g>
    </svg>
  `;
}

/* Secondary Chart 2: Cubic Spline Revenue Trend (Payment View — Exact v55 pathLength="1") */
export function renderRevenueSpline(monthly) {
  const width = 560;
  const height = 210;
  const padL = 26;
  const padR = 24;
  const padT = 22;
  const padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const uid = `spl-${Math.random().toString(36).slice(2, 7)}`;

  const vals = monthly.map((m) => m.revenue);
  const maxVal = Math.max(...vals, 100) * 1.1;
  const minVal = Math.min(...vals, 0) * 0.72;
  const span = Math.max(1, maxVal - minVal);

  const pts = monthly.map((m, i) => ({
    x: padL + (i / Math.max(1, monthly.length - 1)) * plotW,
    y: padT + plotH - ((m.revenue - minVal) / span) * plotH,
    month: m.month,
    val: m.revenue,
  }));

  let linePath = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    linePath += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }

  const base = padT + plotH;
  const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${base} L ${pts[0].x.toFixed(1)} ${base} Z`;

  return `
    <svg class="svg-interactive" data-anim-chart="area" data-on="false" viewBox="0 0 ${width} ${height}" width="100%" height="205">
      <defs>
        <linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.28" />
          <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.01" />
        </linearGradient>
      </defs>
      ${[0, 0.33, 0.66, 1]
        .map((f) => `<line x1="${padL}" y1="${(padT + f * plotH).toFixed(1)}" x2="${width - padR}" y2="${(padT + f * plotH).toFixed(1)}" stroke="var(--line-soft)" stroke-width="1" />`)
        .join('')}
      <path class="area__fill" d="${areaPath}" fill="url(#${uid})" />
      <path class="area__line" pathLength="1" d="${linePath}" fill="none" stroke="var(--accent)" stroke-width="2.8" stroke-linecap="round" />
      ${pts
        .map(
          (p, idx) => `
          <circle class="area__dot" style="--i:${idx}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5" fill="var(--card)" stroke="var(--accent)" stroke-width="2.6" data-tip="${p.month}: $${p.val}k revenue" />
          <text x="${p.x.toFixed(1)}" y="${height - 8}" text-anchor="middle" fill="var(--mute)" font-size="11">${p.month}</text>
        `
        )
        .join('')}
    </svg>
  `;
}

/* Secondary Chart 3: Department Revenue Donut with Hover Isolation (v55) */
export function renderDepartmentDonut(items, size = 180) {
  const total = Math.max(1, items.reduce((s, x) => s + x.value, 0));
  const r = 66;
  const cx = 96;
  const cy = 96;
  const circ = 2 * Math.PI * r;
  let cursor = 0;

  const arcs = items
    .map((item, idx) => {
      const segLen = (item.value / total) * circ;
      const visLen = Math.max(3, segLen - 3);
      const offset = -cursor;
      cursor += segLen;
      const pct = Math.round((item.value / total) * 100);
      return `
        <circle class="donut__arc" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${item.color}" stroke-width="22"
          transform="rotate(-90 ${cx} ${cy})"
          style="--i:${idx}"
          stroke-dasharray="0 ${circ.toFixed(2)}"
          data-target-dasharray="${visLen.toFixed(2)} ${circ.toFixed(2)}"
          stroke-dashoffset="${offset.toFixed(2)}"
          data-tip="${escapeHtml(item.name)}: ${formatMoney(item.value)} (${pct}%)" />
      `;
    })
    .join('');

  const compact = `$${(total / 1000000).toFixed(2)}M`;

  return `
    <svg class="svg-interactive donut-svg" data-anim-chart="donut" data-on="false" viewBox="0 0 192 192" width="${size}" height="${size}">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--track)" stroke-width="22" />
      ${arcs}
      <text x="${cx}" y="94" text-anchor="middle" fill="var(--ink)" font-size="21" font-weight="800">${compact}</text>
      <text x="${cx}" y="112" text-anchor="middle" fill="var(--mute)" font-size="11">total billed</text>
    </svg>
  `;
}

/* Secondary Chart 4: Circular Ring Progress (v55) */
export function renderRingProgress(pct, label, size = 56, strokeWidth = 5.5, color = 'var(--accent)') {
  const clamped = Math.max(0, Math.min(100, pct));
  const r = (size - strokeWidth) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;
  const targetOffset = (circ * (1 - clamped / 100)).toFixed(2);
  return `
    <svg data-anim-chart="ring" data-on="false" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="flex-shrink:0">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--track)" stroke-width="${strokeWidth}" />
      ${
        clamped > 0
          ? `<circle class="ring__fill" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round"
              transform="rotate(-90 ${cx} ${cy})"
              stroke-dasharray="${circ.toFixed(2)}"
              stroke-dashoffset="${circ.toFixed(2)}"
              data-target-offset="${targetOffset}" />`
          : ''
      }
      <text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-weight="700">${escapeHtml(label)}</text>
    </svg>
  `;
}
