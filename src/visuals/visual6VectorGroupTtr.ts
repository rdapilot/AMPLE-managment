import { HUD_THEME } from './threeUtils';
import type { VisualizerInstance } from './types';

export const visual6VectorGroupTtr: VisualizerInstance = {
  id: 'visual-6-vector-ttr',
  title: 'Interactive Vector Group & Turns Ratio (TTR) Analyzer',
  category: 'testing-diagnostics',
  subtitle: '3-phase phasor clock, Dyn11 phase displacement, and off-circuit tap changer verification',
  description:
    'Demystify 3-phase transformer vector groups (Dyn11, YNd1, Dd0, Yy0). Observe the 30° phase angle displacement between primary and secondary windings on a live phasor clock and sinusoidal waveform oscilloscope. Switch tap changer steps to test TTR tolerance against the IEC ±0.5% limit.',
  standards: ['IEC 60076-1', 'IEEE Std C57.12.70', 'IEC 60076-8'],
  ampleService: 'Transformer Turns Ratio (TTR) Testing & Vector Group Verification',
  mount: (container: HTMLElement) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'visual-canvas-wrap';
    wrapper.style.position = 'relative';
    wrapper.style.width = '100%';
    wrapper.style.minHeight = '620px';
    wrapper.style.borderRadius = '1.5rem';
    wrapper.style.overflow = 'hidden';
    wrapper.style.background = HUD_THEME.stageBg('rgba(56, 189, 248, 0.12)');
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

    // Vector Group Presets
    const vgWrap = document.createElement('div');
    vgWrap.style.display = 'flex';
    vgWrap.style.alignItems = 'center';
    vgWrap.style.gap = '0.5rem';

    const vgLabel = document.createElement('span');
    vgLabel.style.fontSize = '0.82rem';
    vgLabel.style.fontWeight = '600';
    vgLabel.style.color = HUD_THEME.textMuted;
    vgLabel.textContent = 'Vector Group:';

    const vgBtns = document.createElement('div');
    vgBtns.style.display = 'flex';
    vgBtns.style.gap = '0.4rem';

    interface VectorGroupConfig {
      code: string;
      title: string;
      primary: 'Delta' | 'Star';
      secondary: 'Delta' | 'Star';
      phaseShiftDeg: number; // Secondary relative to primary
      clockHour: number;
      desc: string;
    }

    const vectorGroups: VectorGroupConfig[] = [
      {
        code: 'Dyn11',
        title: 'Dyn11 (Standard Distribution)',
        primary: 'Delta',
        secondary: 'Star',
        phaseShiftDeg: 30, // LV leads HV by 30° (11 o'clock)
        clockHour: 11,
        desc: 'Most common distribution standard in Uganda & East Africa. Delta HV suppresses 3rd harmonic; Star LV provides neutral for 415V/240V dual loads.',
      },
      {
        code: 'YNd1',
        title: 'YNd1 (Generator Step-Up)',
        primary: 'Star',
        secondary: 'Delta',
        phaseShiftDeg: -30, // LV lags HV by 30° (1 o'clock)
        clockHour: 1,
        desc: 'Typical for power generation. Star primary provides neutral for ground fault sensing; Delta secondary feeds high-voltage transmission lines.',
      },
      {
        code: 'Dd0',
        title: 'Dd0 (Zero Shift Industrial)',
        primary: 'Delta',
        secondary: 'Delta',
        phaseShiftDeg: 0,
        clockHour: 0,
        desc: 'Zero phase angle displacement between primary and secondary. Frequently used in industrial drives and arc furnace transformers.',
      },
      {
        code: 'Yy0',
        title: 'Yy0 (Star-Star)',
        primary: 'Star',
        secondary: 'Star',
        phaseShiftDeg: 0,
        clockHour: 0,
        desc: 'Star primary and secondary with neutral available on both sides. Requires tertiary delta winding or 3-limb core to stabilize neutral.',
      },
    ];

    let currentVg = vectorGroups[0];

    // Tap Changer Selector
    interface TapStep {
      tap: number;
      ratioFactor: number;
      primaryV: number;
      secondaryV: number;
      label: string;
    }

    const tapSteps: TapStep[] = [
      { tap: 1, ratioFactor: 1.05, primaryV: 11550, secondaryV: 415, label: 'Tap 1 (+5.0%)' },
      { tap: 2, ratioFactor: 1.025, primaryV: 11275, secondaryV: 415, label: 'Tap 2 (+2.5%)' },
      { tap: 3, ratioFactor: 1.0, primaryV: 11000, secondaryV: 415, label: 'Tap 3 (Nominal 11kV)' },
      { tap: 4, ratioFactor: 0.975, primaryV: 10725, secondaryV: 415, label: 'Tap 4 (-2.5%)' },
      { tap: 5, ratioFactor: 0.95, primaryV: 10450, secondaryV: 415, label: 'Tap 5 (-5.0%)' },
    ];
    let currentTap = tapSteps[2]; // Nominal Tap 3

    vectorGroups.forEach((vg, idx) => {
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
      b.textContent = vg.code;

      b.addEventListener('click', () => {
        currentVg = vg;
        vgBtns.querySelectorAll('button').forEach((btn) => {
          btn.style.background = HUD_THEME.btnBg;
          btn.style.borderColor = HUD_THEME.btnBorder;
        });
        b.style.background = HUD_THEME.accentDim;
        b.style.borderColor = HUD_THEME.accent;
        updateVisuals();
      });

      vgBtns.appendChild(b);
    });

    vgWrap.append(vgLabel, vgBtns);

    // Tap Changer Dropdown
    const tapWrap = document.createElement('div');
    tapWrap.style.display = 'flex';
    tapWrap.style.alignItems = 'center';
    tapWrap.style.gap = '0.5rem';

    const tapLabel = document.createElement('span');
    tapLabel.style.fontSize = '0.82rem';
    tapLabel.style.fontWeight = '600';
    tapLabel.style.color = HUD_THEME.textMuted;
    tapLabel.textContent = 'Off-Circuit Tap:';

    const tapSelect = document.createElement('select');
    tapSelect.style.padding = '0.4rem 0.8rem';
    tapSelect.style.fontSize = '0.78rem';
    tapSelect.style.borderRadius = '2rem';
    tapSelect.style.background = '#0f172a';
    tapSelect.style.border = `1px solid ${HUD_THEME.btnBorder}`;
    tapSelect.style.color = HUD_THEME.text;
    tapSelect.style.cursor = 'pointer';

    tapSteps.forEach((ts) => {
      const opt = document.createElement('option');
      opt.value = String(ts.tap);
      opt.textContent = ts.label;
      opt.style.background = '#0f172a';
      opt.style.color = '#f8fafc';
      if (ts.tap === 3) opt.selected = true;
      tapSelect.appendChild(opt);
    });

    tapSelect.addEventListener('change', () => {
      const selected = tapSteps.find((ts) => ts.tap === parseInt(tapSelect.value, 10));
      if (selected) {
        currentTap = selected;
        updateVisuals();
      }
    });

    tapWrap.append(tapLabel, tapSelect);
    topBar.append(vgWrap, tapWrap);
    wrapper.appendChild(topBar);

    // Middle Canvas Split Layout: Left Phasor Clock + Right Oscillogram
    const splitGrid = document.createElement('div');
    splitGrid.style.display = 'grid';
    splitGrid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(320px, 1fr))';
    splitGrid.style.gap = '1.25rem';
    splitGrid.style.flex = '1';

    // 1. Phasor Clock Canvas Container
    const phasorCard = document.createElement('div');
    phasorCard.style.background = HUD_THEME.cardBg;
    phasorCard.style.borderRadius = '1rem';
    phasorCard.style.border = HUD_THEME.cardBorder;
    phasorCard.style.padding = '1.25rem';
    phasorCard.style.display = 'flex';
    phasorCard.style.flexDirection = 'column';
    phasorCard.style.alignItems = 'center';

    const phasorTitle = document.createElement('div');
    phasorTitle.style.fontSize = '0.85rem';
    phasorTitle.style.fontWeight = '600';
    phasorTitle.style.color = HUD_THEME.text;
    phasorTitle.style.marginBottom = '0.75rem';
    phasorTitle.innerHTML = `Phasor Displacement Clock (<span id="clockHourText" style="color:${HUD_THEME.accent};">11 o'clock / 30°</span>)`;
    phasorCard.appendChild(phasorTitle);

    const phasorCanvas = document.createElement('canvas');
    phasorCanvas.width = 320;
    phasorCanvas.height = 320;
    phasorCanvas.style.maxWidth = '100%';
    phasorCard.appendChild(phasorCanvas);

    // 2. Waveform Oscillogram Canvas Container
    const waveCard = document.createElement('div');
    waveCard.style.background = HUD_THEME.cardBg;
    waveCard.style.borderRadius = '1rem';
    waveCard.style.border = HUD_THEME.cardBorder;
    waveCard.style.padding = '1.25rem';
    waveCard.style.display = 'flex';
    waveCard.style.flexDirection = 'column';

    const waveTitle = document.createElement('div');
    waveTitle.style.fontSize = '0.85rem';
    waveTitle.style.fontWeight = '600';
    waveTitle.style.color = HUD_THEME.text;
    waveTitle.style.marginBottom = '0.75rem';
    waveTitle.textContent = '3-Phase AC Sinusoidal Waveforms (HV Solid vs LV Dashed)';
    waveCard.appendChild(waveTitle);

    const waveCanvas = document.createElement('canvas');
    waveCanvas.width = 460;
    waveCanvas.height = 240;
    waveCanvas.style.width = '100%';
    waveCanvas.style.height = '240px';
    waveCard.appendChild(waveCanvas);

    // TTR Calculation Card below Waveform
    const ttrCard = document.createElement('div');
    ttrCard.style.marginTop = '0.75rem';
    ttrCard.style.padding = '0.75rem 1rem';
    ttrCard.style.borderRadius = '0.75rem';
    ttrCard.style.background = 'rgba(255,255,255,0.04)';
    ttrCard.style.border = `1px solid ${HUD_THEME.btnBorder}`;
    ttrCard.style.display = 'flex';
    ttrCard.style.justifyContent = 'space-between';
    ttrCard.style.flexWrap = 'wrap';
    ttrCard.style.gap = '0.5rem';

    ttrCard.innerHTML = `
      <div>
        <div style="font-size:0.72rem; color:${HUD_THEME.textMuted};">Theoretical Turns Ratio</div>
        <div id="ttrTheo" style="font-size:1.1rem; font-weight:700; font-family:var(--mono); color:${HUD_THEME.text};">26.50 : 1</div>
      </div>
      <div>
        <div style="font-size:0.72rem; color:${HUD_THEME.textMuted};">Measured TTR (AMPLE Field Test)</div>
        <div id="ttrMeas" style="font-size:1.1rem; font-weight:700; font-family:var(--mono); color:#10b981;">26.51 : 1 (+0.04%)</div>
      </div>
      <div>
        <div style="font-size:0.72rem; color:${HUD_THEME.textMuted};">IEC 60076 Tolerance</div>
        <div style="font-size:1.1rem; font-weight:700; color:#38bdf8;">± 0.5% PASS</div>
      </div>
    `;
    waveCard.appendChild(ttrCard);

    splitGrid.append(phasorCard, waveCard);
    wrapper.appendChild(splitGrid);

    // Bottom Description Banner
    const descBanner = document.createElement('div');
    descBanner.id = 'vgDescBanner';
    descBanner.style.padding = '0.75rem 1rem';
    descBanner.style.borderRadius = '0.75rem';
    descBanner.style.background = 'rgba(255, 59, 29, 0.12)';
    descBanner.style.border = '1px solid rgba(255, 59, 29, 0.32)';
    descBanner.style.fontSize = '0.78rem';
    descBanner.style.color = '#e2e8f0';
    descBanner.style.lineHeight = '1.45';
    descBanner.innerHTML = `<strong>${currentVg.title}:</strong> ${currentVg.desc}`;
    wrapper.appendChild(descBanner);

    // DRAWING LOGIC: Phasor Clock
    const pCtx = phasorCanvas.getContext('2d')!;
    const wCtx = waveCanvas.getContext('2d')!;
    let animPhase = 0;
    let animId: number | null = null;

    function drawPhasorClock() {
      const w = phasorCanvas.width;
      const h = phasorCanvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const radius = 110;

      pCtx.clearRect(0, 0, w, h);

      // Outer clock ring
      pCtx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      pCtx.lineWidth = 2;
      pCtx.beginPath();
      pCtx.arc(cx, cy, radius, 0, Math.PI * 2);
      pCtx.stroke();

      // Clock Hour Ticks (12, 1, 2, ..., 11)
      pCtx.fillStyle = 'rgba(248, 250, 252, 0.5)';
      pCtx.font = '11px sans-serif';
      pCtx.textAlign = 'center';
      pCtx.textBaseline = 'middle';

      for (let hour = 0; hour < 12; hour++) {
        const angle = (hour * 30 - 90) * (Math.PI / 180);
        const tx = cx + Math.cos(angle) * (radius + 18);
        const ty = cy + Math.sin(angle) * (radius + 18);
        pCtx.fillText(hour === 0 ? '12' : String(hour), tx, ty);

        // tick mark
        const x1 = cx + Math.cos(angle) * (radius - 5);
        const y1 = cy + Math.sin(angle) * (radius - 5);
        const x2 = cx + Math.cos(angle) * radius;
        const y2 = cy + Math.sin(angle) * radius;
        pCtx.beginPath();
        pCtx.moveTo(x1, y1);
        pCtx.lineTo(x2, y2);
        pCtx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        pCtx.stroke();
      }

      // Draw Vector Arrow Helper
      function drawArrow(angleDeg: number, len: number, color: string, label: string, isDashed = false) {
        const rad = (angleDeg - 90) * (Math.PI / 180);
        const ex = cx + Math.cos(rad) * len;
        const ey = cy + Math.sin(rad) * len;

        pCtx.save();
        pCtx.strokeStyle = color;
        pCtx.fillStyle = color;
        pCtx.lineWidth = isDashed ? 2.5 : 3;
        if (isDashed) pCtx.setLineDash([4, 4]);

        pCtx.beginPath();
        pCtx.moveTo(cx, cy);
        pCtx.lineTo(ex, ey);
        pCtx.stroke();

        // Arrowhead
        pCtx.setLineDash([]);
        const headLen = 9;
        const arrowAngle = Math.PI / 6;
        pCtx.beginPath();
        pCtx.moveTo(ex, ey);
        pCtx.lineTo(ex - headLen * Math.cos(rad - arrowAngle), ey - headLen * Math.sin(rad - arrowAngle));
        pCtx.lineTo(ex - headLen * Math.cos(rad + arrowAngle), ey - headLen * Math.sin(rad + arrowAngle));
        pCtx.closePath();
        pCtx.fill();

        // Label
        pCtx.font = 'bold 12px sans-serif';
        const lx = cx + Math.cos(rad) * (len + 16);
        const ly = cy + Math.sin(rad) * (len + 16);
        pCtx.fillText(label, lx, ly);
        pCtx.restore();
      }

      // Primary HV Vectors (Solid, Radius 95)
      // Reference Phase U1 at 12 o'clock (0°)
      drawArrow(0, 95, '#ef4444', '1U (0°)');
      drawArrow(120, 95, '#f59e0b', '1V (120°)');
      drawArrow(240, 95, '#3b82f6', '1W (240°)');

      // Secondary LV Vectors (Dashed, Radius 68, shifted by vector group angle)
      // Note: In clock convention, hour H corresponds to angle = H * 30°
      const shiftAngle = currentVg.clockHour * 30;
      drawArrow(shiftAngle, 68, '#22c55e', `2u (${currentVg.clockHour}h)`, true);
      drawArrow(shiftAngle + 120, 68, '#eab308', '2v', true);
      drawArrow(shiftAngle + 240, 68, '#06b6d4', '2w', true);
    }

    // DRAWING LOGIC: 3-Phase Sinusoidal Waveforms
    function drawWaveforms() {
      const w = waveCanvas.width;
      const h = waveCanvas.height;
      const cy = h / 2;

      wCtx.clearRect(0, 0, w, h);

      // Grid Lines
      wCtx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      wCtx.lineWidth = 1;

      wCtx.beginPath();
      wCtx.moveTo(0, cy);
      wCtx.lineTo(w, cy);
      wCtx.stroke();

      // Phases A, B, C
      const phases = [
        { name: 'Phase A', offsetDeg: 0, color: '#ef4444' },
        { name: 'Phase B', offsetDeg: 120, color: '#f59e0b' },
        { name: 'Phase C', offsetDeg: 240, color: '#3b82f6' },
      ];

      // Primary HV Waves (Solid)
      phases.forEach((p) => {
        wCtx.strokeStyle = p.color;
        wCtx.lineWidth = 2;
        wCtx.setLineDash([]);
        wCtx.beginPath();

        for (let x = 0; x < w; x++) {
          const t = (x / w) * Math.PI * 4; // 2 full cycles
          const rad = t + (p.offsetDeg * Math.PI) / 180 + animPhase;
          const y = cy - Math.sin(rad) * 75;
          if (x === 0) wCtx.moveTo(x, y);
          else wCtx.lineTo(x, y);
        }
        wCtx.stroke();
      });

      // Secondary LV Waves (Dashed, smaller amplitude, phase-shifted)
      const lvShiftRad = (currentVg.phaseShiftDeg * Math.PI) / 180;
      phases.forEach((p) => {
        wCtx.strokeStyle = p.color;
        wCtx.lineWidth = 2;
        wCtx.setLineDash([4, 4]);
        wCtx.beginPath();

        for (let x = 0; x < w; x++) {
          const t = (x / w) * Math.PI * 4;
          const rad = t + (p.offsetDeg * Math.PI) / 180 + animPhase + lvShiftRad;
          const y = cy - Math.sin(rad) * 45;
          if (x === 0) wCtx.moveTo(x, y);
          else wCtx.lineTo(x, y);
        }
        wCtx.stroke();
      });
    }

    function updateVisuals() {
      const banner = document.getElementById('vgDescBanner');
      if (banner) {
        banner.innerHTML = `<strong>${currentVg.title}:</strong> ${currentVg.desc}`;
      }

      const clockText = document.getElementById('clockHourText');
      if (clockText) {
        clockText.textContent = `${currentVg.clockHour} o'clock / ${currentVg.phaseShiftDeg}°`;
      }

      // Theoretical ratio calculation
      const baseRatio = (11000 / 415) * (currentVg.primary === 'Delta' && currentVg.secondary === 'Star' ? Math.sqrt(3) : 1);
      const tapRatio = (baseRatio * currentTap.ratioFactor).toFixed(2);
      const measError = (Math.random() * 0.08 - 0.04).toFixed(2);
      const measuredRatio = (Number(tapRatio) * (1 + Number(measError) / 100)).toFixed(2);

      const theoDisplay = document.getElementById('ttrTheo');
      const measDisplay = document.getElementById('ttrMeas');
      if (theoDisplay) theoDisplay.textContent = `${tapRatio} : 1`;
      if (measDisplay) measDisplay.textContent = `${measuredRatio} : 1 (${Number(measError) >= 0 ? '+' : ''}${measError}%)`;

      drawPhasorClock();
    }

    function renderLoop() {
      animPhase += 0.035;
      drawWaveforms();
      animId = requestAnimationFrame(renderLoop);
    }
    renderLoop();
    updateVisuals();

    container.appendChild(wrapper);

    return () => {
      if (animId !== null) cancelAnimationFrame(animId);
      wrapper.remove();
    };
  },
};
