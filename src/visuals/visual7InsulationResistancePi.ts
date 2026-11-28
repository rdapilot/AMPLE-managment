import { HUD_THEME } from './threeUtils';
import type { VisualizerInstance } from './types';

export const visual7InsulationResistancePi: VisualizerInstance = {
  id: 'visual-7-insulation-pi',
  title: 'Insulation Resistance & Polarization Index (PI) Analyzer',
  category: 'testing-diagnostics',
  subtitle: '10-minute Megger absorption curve, dielectric absorption ratio (DAR), and moisture diagnosis',
  description:
    'Simulate a 1000V DC Megger insulation resistance test over a 10-minute sweep. Analyze how capacitive charging, dielectric polarization, and leakage currents dictate the insulation health curve. Compare dry healthy insulation with moisture-saturated and thermally aged windings.',
  standards: ['IEEE Std 43', 'IEEE Std C57.152', 'IEC 60076-1'],
  ampleService: 'Insulation Resistance Testing, Polarization Index (PI), Dielectric Absorption & Oven Drying',
  mount: (container: HTMLElement) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'visual-canvas-wrap';
    wrapper.style.position = 'relative';
    wrapper.style.width = '100%';
    wrapper.style.minHeight = '620px';
    wrapper.style.borderRadius = '1.5rem';
    wrapper.style.overflow = 'hidden';
    wrapper.style.background = HUD_THEME.stageBg('rgba(168, 85, 247, 0.12)');
    wrapper.style.border = '1px solid var(--hairline)';
    wrapper.style.color = HUD_THEME.text;
    wrapper.style.padding = '1.5rem';
    wrapper.style.display = 'flex';
    wrapper.style.flexDirection = 'column';
    wrapper.style.gap = '1.25rem';

    // Top Controls Bar
    const topBar = document.createElement('div');
    topBar.style.display = 'flex';
    topBar.style.justifyContent = 'space-between';
    topBar.style.alignItems = 'center';
    topBar.style.flexWrap = 'wrap';
    topBar.style.gap = '1rem';

    interface ConditionConfig {
      id: 'healthy' | 'moisture' | 'aged';
      name: string;
      r15: number;
      r60: number;
      r600: number;
      pi: number;
      dar: number;
      status: string;
      statusColor: string;
      color: string;
      desc: string;
      ampleRemedy: string;
    }

    const conditions: ConditionConfig[] = [
      {
        id: 'healthy',
        name: 'Dry & Healthy Insulation',
        r15: 1.8,
        r60: 3.2,
        r600: 7.8,
        pi: 2.44,
        dar: 1.78,
        status: 'EXCELLENT (PI ≥ 2.0)',
        statusColor: '#10b981',
        color: '#10b981',
        desc: 'Dielectric absorption continues steadily over 10 minutes. Minimal conduction leakage current indicates dry cellulose paper and clean oil.',
        ampleRemedy: 'Certified for full utility continuous service. Routine annual oil sampling recommended.',
      },
      {
        id: 'moisture',
        name: 'Moisture Ingress / Wet Insulation',
        r15: 0.9,
        r60: 1.1,
        r600: 1.3,
        pi: 1.18,
        dar: 1.22,
        status: 'QUESTIONABLE / MOIST (PI 1.0 - 1.5)',
        statusColor: '#f59e0b',
        color: '#f59e0b',
        desc: 'Water molecules create resistive conductive bridges. Resistance flattens prematurely after 60 seconds without meaningful polarization.',
        ampleRemedy: 'AMPLE Solution: On-site hot oil circulation and vacuum drying or workshop oven baking to dehydrate windings.',
      },
      {
        id: 'aged',
        name: 'Thermally Degraded / Sludge Contaminated',
        r15: 0.45,
        r60: 0.48,
        r600: 0.42,
        pi: 0.88,
        dar: 1.07,
        status: 'DANGEROUS / DEFECTIVE (PI < 1.0)',
        statusColor: '#ef4444',
        color: '#ef4444',
        desc: 'Resistance actually drops over time due to thermal runaway and conductive carbon sludge under DC electrical stress.',
        ampleRemedy: 'AMPLE Emergency Intervention: Full transformer teardown, chemical core flushing, and complete coil rewinding.',
      },
    ];

    let currentCond = conditions[0];

    // Condition Selector Pills
    const condWrap = document.createElement('div');
    condWrap.style.display = 'flex';
    condWrap.style.alignItems = 'center';
    condWrap.style.gap = '0.5rem';

    const condLabel = document.createElement('span');
    condLabel.style.fontSize = '0.82rem';
    condLabel.style.fontWeight = '600';
    condLabel.style.color = HUD_THEME.textMuted;
    condLabel.textContent = 'Insulation State:';

    const condBtns = document.createElement('div');
    condBtns.style.display = 'flex';
    condBtns.style.flexWrap = 'wrap';
    condBtns.style.gap = '0.4rem';

    conditions.forEach((c, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.style.padding = '0.4rem 0.8rem';
      b.style.fontSize = '0.78rem';
      b.style.fontWeight = '600';
      b.style.borderRadius = '2rem';
      b.style.background = idx === 0 ? HUD_THEME.accentDim : HUD_THEME.btnBg;
      b.style.border = idx === 0 ? `1px solid ${HUD_THEME.accent}` : `1px solid ${HUD_THEME.btnBorder}`;
      b.style.color = HUD_THEME.text;
      b.style.cursor = 'pointer';
      b.textContent = c.name;

      b.addEventListener('click', () => {
        currentCond = c;
        condBtns.querySelectorAll('button').forEach((btn) => {
          btn.style.background = HUD_THEME.btnBg;
          btn.style.borderColor = HUD_THEME.btnBorder;
        });
        b.style.background = HUD_THEME.accentDim;
        b.style.borderColor = HUD_THEME.accent;
        currentSimTime = 600; // show full curve
        updateUI();
      });

      condBtns.appendChild(b);
    });

    condWrap.append(condLabel, condBtns);

    // Test Voltage Selector
    const vWrap = document.createElement('div');
    vWrap.style.display = 'flex';
    vWrap.style.alignItems = 'center';
    vWrap.style.gap = '0.5rem';

    const vLabel = document.createElement('span');
    vLabel.style.fontSize = '0.82rem';
    vLabel.style.fontWeight = '600';
    vLabel.style.color = HUD_THEME.textMuted;
    vLabel.textContent = 'Megger Voltage:';

    const vSelect = document.createElement('select');
    vSelect.style.padding = '0.4rem 0.8rem';
    vSelect.style.fontSize = '0.78rem';
    vSelect.style.borderRadius = '2rem';
    vSelect.style.background = '#0f172a';
    vSelect.style.border = `1px solid ${HUD_THEME.btnBorder}`;
    vSelect.style.color = HUD_THEME.text;
    vSelect.innerHTML = '<option style="background:#0f172a;color:#f8fafc;" selected>1000V DC (Distribution)</option><option style="background:#0f172a;color:#f8fafc;">2500V DC (Power Trans)</option><option style="background:#0f172a;color:#f8fafc;">5000V DC (EHV)</option>';

    vWrap.append(vLabel, vSelect);
    topBar.append(condWrap, vWrap);
    wrapper.appendChild(topBar);

    // Middle Canvas & Telemetry Split Layout
    const splitGrid = document.createElement('div');
    splitGrid.style.display = 'grid';
    splitGrid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(320px, 1fr))';
    splitGrid.style.gap = '1.25rem';
    splitGrid.style.flex = '1';

    // Chart Card
    const chartCard = document.createElement('div');
    chartCard.style.background = HUD_THEME.cardBg;
    chartCard.style.borderRadius = '1rem';
    chartCard.style.border = HUD_THEME.cardBorder;
    chartCard.style.padding = '1.25rem';
    chartCard.style.display = 'flex';
    chartCard.style.flexDirection = 'column';

    const chartTitle = document.createElement('div');
    chartTitle.style.display = 'flex';
    chartTitle.style.justifyContent = 'space-between';
    chartTitle.style.fontSize = '0.85rem';
    chartTitle.style.fontWeight = '600';
    chartTitle.style.color = HUD_THEME.text;
    chartTitle.style.marginBottom = '0.75rem';
    chartTitle.innerHTML = `<span>Megger Insulation Resistance vs Time (Giga-Ohms)</span><span id="sweepTime" style="color:${HUD_THEME.accent};">t = 10 min (600s)</span>`;
    chartCard.appendChild(chartTitle);

    const chartCanvas = document.createElement('canvas');
    chartCanvas.width = 540;
    chartCanvas.height = 280;
    chartCanvas.style.width = '100%';
    chartCanvas.style.height = '280px';
    chartCard.appendChild(chartCanvas);

    // Sweep Controller Row
    const sweepRow = document.createElement('div');
    sweepRow.style.marginTop = '0.75rem';
    sweepRow.style.display = 'flex';
    sweepRow.style.alignItems = 'center';
    sweepRow.style.gap = '0.75rem';

    const sweepBtn = document.createElement('button');
    sweepBtn.type = 'button';
    sweepBtn.style.padding = '0.45rem 0.9rem';
    sweepBtn.style.fontSize = '0.78rem';
    sweepBtn.style.fontWeight = '600';
    sweepBtn.style.borderRadius = '2rem';
    sweepBtn.style.background = HUD_THEME.accent;
    sweepBtn.style.border = 'none';
    sweepBtn.style.color = '#fff';
    sweepBtn.style.cursor = 'pointer';
    sweepBtn.textContent = 'Simulate 10-Min Sweep';

    const timeSlider = document.createElement('input');
    timeSlider.type = 'range';
    timeSlider.min = '0';
    timeSlider.max = '600';
    timeSlider.value = '600';
    timeSlider.style.flex = '1';
    timeSlider.style.accentColor = HUD_THEME.accent;
    timeSlider.style.cursor = 'pointer';

    sweepRow.append(sweepBtn, timeSlider);
    chartCard.appendChild(sweepRow);

    // Right Telemetry Card
    const rightCard = document.createElement('div');
    rightCard.style.background = HUD_THEME.cardBg;
    rightCard.style.borderRadius = '1rem';
    rightCard.style.border = HUD_THEME.cardBorder;
    rightCard.style.padding = '1.25rem';
    rightCard.style.display = 'flex';
    rightCard.style.flexDirection = 'column';
    rightCard.style.gap = '0.85rem';

    const rTitle = document.createElement('div');
    rTitle.style.fontSize = '0.85rem';
    rTitle.style.fontWeight = '600';
    rTitle.style.textTransform = 'uppercase';
    rTitle.style.letterSpacing = '0.05em';
    rTitle.style.color = HUD_THEME.textMuted;
    rTitle.textContent = 'Dielectric Health Diagnostics';

    const piMetric = document.createElement('div');
    piMetric.innerHTML = `
      <div style="font-size:0.75rem; color:${HUD_THEME.textMuted};">Polarization Index (PI = R₁₀ₘ / R₁ₘ)</div>
      <div id="piVal" style="font-size:1.85rem; font-weight:800; font-family:var(--mono); color:#10b981;">2.44</div>
    `;

    const darMetric = document.createElement('div');
    darMetric.innerHTML = `
      <div style="font-size:0.75rem; color:${HUD_THEME.textMuted};">Dielectric Absorption Ratio (DAR = R₆₀ₛ / R₁₅ₛ)</div>
      <div id="darVal" style="font-size:1.35rem; font-weight:700; font-family:var(--mono); color:${HUD_THEME.text};">1.78</div>
    `;

    const statusBadge = document.createElement('div');
    statusBadge.id = 'piStatusBadge';
    statusBadge.style.padding = '0.55rem 0.8rem';
    statusBadge.style.borderRadius = '0.6rem';
    statusBadge.style.fontSize = '0.78rem';
    statusBadge.style.fontWeight = '600';
    statusBadge.style.background = 'rgba(16, 185, 129, 0.15)';
    statusBadge.style.border = '1px solid rgba(16, 185, 129, 0.4)';
    statusBadge.style.color = '#34d399';
    statusBadge.textContent = 'EXCELLENT (PI ≥ 2.0): Minimal leakage, dry solid insulation';

    const remedyCard = document.createElement('div');
    remedyCard.id = 'piRemedyCard';
    remedyCard.style.padding = '0.65rem 0.85rem';
    remedyCard.style.borderRadius = '0.6rem';
    remedyCard.style.background = 'rgba(255, 59, 29, 0.12)';
    remedyCard.style.border = '1px solid rgba(255, 59, 29, 0.32)';
    remedyCard.style.fontSize = '0.75rem';
    remedyCard.style.color = '#e2e8f0';
    remedyCard.style.lineHeight = '1.45';
    remedyCard.innerHTML = `<strong>AMPLE Service Action:</strong> ${currentCond.ampleRemedy}`;

    rightCard.append(rTitle, piMetric, darMetric, statusBadge, remedyCard);
    splitGrid.append(chartCard, rightCard);
    wrapper.appendChild(splitGrid);

    // DRAWING LOGIC: Resistance vs Time Chart
    const ctx = chartCanvas.getContext('2d')!;
    let currentSimTime = 600; // seconds
    let isSweeping = false;

    function getResistanceAt(t: number, cond: ConditionConfig): number {
      if (t <= 0) return 0.01;
      if (cond.id === 'healthy') {
        // High steep climb: initial charging + deep polarization
        return 0.5 + 2.7 * Math.pow(t / 60, 0.42);
      } else if (cond.id === 'moisture') {
        // Low ceiling: quick saturation due to conductive moisture
        return 0.6 + 0.65 * (1 - Math.exp(-t / 35));
      } else {
        // Aged: initial rise then slight thermal drop
        return 0.4 + 0.15 * (1 - Math.exp(-t / 25)) - 0.12 * (t / 600);
      }
    }

    function drawChart() {
      const w = chartCanvas.width;
      const h = chartCanvas.height;
      const padLeft = 55;
      const padBottom = 35;
      const padTop = 20;
      const padRight = 20;

      ctx.clearRect(0, 0, w, h);

      // Axes & Grid
      const plotW = w - padLeft - padRight;
      const plotH = h - padTop - padBottom;
      const maxR = 9.0; // Giga-ohms

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;

      // Horizontal Grid (0, 2, 4, 6, 8 GΩ)
      ctx.fillStyle = 'rgba(248, 250, 252, 0.4)';
      ctx.font = '10px monospace';
      ctx.textAlign = 'right';

      for (let r = 0; r <= 8; r += 2) {
        const y = padTop + plotH - (r / maxR) * plotH;
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(w - padRight, y);
        ctx.stroke();
        ctx.fillText(`${r} GΩ`, padLeft - 8, y + 3);
      }

      // Vertical Grid Lines for key test milestones: 15s, 60s (1 min), 600s (10 min)
      const milestones = [
        { t: 15, label: '15s' },
        { t: 60, label: '1m (60s)' },
        { t: 300, label: '5m' },
        { t: 600, label: '10m (600s)' },
      ];

      ctx.textAlign = 'center';
      milestones.forEach((m) => {
        const x = padLeft + (m.t / 600) * plotW;
        ctx.beginPath();
        ctx.moveTo(x, padTop);
        ctx.lineTo(x, padTop + plotH);
        ctx.strokeStyle = m.t === 60 || m.t === 600 ? 'rgba(255, 36, 0, 0.25)' : 'rgba(255, 255, 255, 0.08)';
        ctx.stroke();
        ctx.fillText(m.label, x, padTop + plotH + 18);
      });

      // Plot All 3 Curves with current condition emphasized
      conditions.forEach((c) => {
        const isCurrent = c.id === currentCond.id;
        ctx.save();
        ctx.strokeStyle = isCurrent ? c.color : 'rgba(255, 255, 255, 0.12)';
        ctx.lineWidth = isCurrent ? 3 : 1.5;

        ctx.beginPath();
        const limitT = isCurrent ? currentSimTime : 600;

        for (let t = 0; t <= limitT; t += 2) {
          const r = getResistanceAt(t, c);
          const x = padLeft + (t / 600) * plotW;
          const y = padTop + plotH - (r / maxR) * plotH;

          if (t === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Milestone Dots on current curve
        if (isCurrent) {
          [15, 60, 600].forEach((mt) => {
            if (currentSimTime >= mt) {
              const r = getResistanceAt(mt, c);
              const mx = padLeft + (mt / 600) * plotW;
              const my = padTop + plotH - (r / maxR) * plotH;

              ctx.fillStyle = c.color;
              ctx.beginPath();
              ctx.arc(mx, my, 4, 0, Math.PI * 2);
              ctx.fill();

              ctx.font = 'bold 10px monospace';
              ctx.fillText(`${r.toFixed(2)} GΩ`, mx, my - 8);
            }
          });
        }
        ctx.restore();
      });
    }

    function updateUI() {
      const piVal = document.getElementById('piVal');
      const darVal = document.getElementById('darVal');
      const badge = document.getElementById('piStatusBadge');
      const remedy = document.getElementById('piRemedyCard');
      const timeDisplay = document.getElementById('sweepTime');

      if (timeDisplay) {
        timeDisplay.textContent = `t = ${(currentSimTime / 60).toFixed(1)} min (${Math.round(currentSimTime)}s)`;
      }

      if (piVal) {
        piVal.textContent = currentCond.pi.toFixed(2);
        piVal.style.color = currentCond.statusColor;
      }
      if (darVal) {
        darVal.textContent = currentCond.dar.toFixed(2);
      }

      if (badge) {
        badge.style.color = currentCond.statusColor;
        badge.style.background = `${currentCond.statusColor}18`;
        badge.style.borderColor = `${currentCond.statusColor}50`;
        badge.textContent = `${currentCond.status}: ${currentCond.desc}`;
      }

      if (remedy) {
        remedy.innerHTML = `<strong>AMPLE Service Action:</strong> ${currentCond.ampleRemedy}`;
      }

      drawChart();
    }

    timeSlider.addEventListener('input', () => {
      currentSimTime = parseInt(timeSlider.value, 10);
      updateUI();
    });

    let sweepAnimId: number | null = null;
    sweepBtn.addEventListener('click', () => {
      if (isSweeping) return;
      isSweeping = true;
      currentSimTime = 0;

      function stepSweep() {
        currentSimTime = Math.min(600, currentSimTime + 12);
        timeSlider.value = String(Math.round(currentSimTime));
        updateUI();

        if (currentSimTime < 600) {
          sweepAnimId = requestAnimationFrame(stepSweep);
        } else {
          isSweeping = false;
        }
      }
      stepSweep();
    });

    updateUI();
    container.appendChild(wrapper);

    return () => {
      if (sweepAnimId !== null) cancelAnimationFrame(sweepAnimId);
      wrapper.remove();
    };
  },
};
