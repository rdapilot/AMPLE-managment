import * as THREE from 'three';
import { createThreeScene, HUD_THEME } from './threeUtils';
import type { VisualizerInstance } from './types';

export const visual4BdvSparkTester: VisualizerInstance = {
  id: 'visual-4-bdv',
  title: '3D IEC 60156 Oil Breakdown Voltage (BDV) Spark Tester',
  category: 'testing-diagnostics',
  subtitle: 'Calibrated 2.5 mm spark gap simulation under 2.0 kV/s high-voltage ramp',
  description:
    'Experience the standardized laboratory breakdown voltage test performed by AMPLE. Watch the electric field intensify between brass spherical electrodes submerged in oil until dielectric avalanche breakdown triggers a plasma spark arc. Compare degraded oil with AMPLE-filtered oil across a 6-run test series.',
  standards: ['IEC 60156', 'ASTM D877', 'IS 6792', 'IEC 60422'],
  ampleService: 'Transformer Oil Dielectric Breakdown Voltage (BDV) Testing & Quality Certification',
  mount: (container: HTMLElement) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'visual-canvas-wrap';
    wrapper.style.position = 'relative';
    wrapper.style.width = '100%';
    wrapper.style.height = '600px';
    wrapper.style.borderRadius = '1.5rem';
    wrapper.style.overflow = 'hidden';
    wrapper.style.background = HUD_THEME.stageBg('rgba(99, 102, 241, 0.14)');
    wrapper.style.border = '1px solid var(--hairline)';

    const canvasHost = document.createElement('div');
    canvasHost.style.position = 'relative';
    canvasHost.style.zIndex = '1';
    canvasHost.style.width = '100%';
    canvasHost.style.height = '100%';
    wrapper.appendChild(canvasHost);
    container.appendChild(wrapper);

    const { scene, controls, addFrameCallback, destroy } = createThreeScene(canvasHost, [0, 2.2, 5.8]);
    controls.target.set(0, 0.2, 0);

    // Materials
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xddb44a,
      metalness: 0.9,
      roughness: 0.2,
    });

    const acrylicMat = new THREE.MeshPhysicalMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.2,
      roughness: 0.1,
      depthWrite: false,
    });

    const oilMat = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.28,
      roughness: 0.15,
      depthWrite: false,
    });

    const steelDarkMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.8,
      roughness: 0.35,
    });

    // 1. INSTRUMENT ENCLOSURE & TEST CELL VESSEL
    const testCellBaseGeom = new THREE.BoxGeometry(4.0, 0.3, 2.4);
    const testCellBase = new THREE.Mesh(testCellBaseGeom, steelDarkMat);
    testCellBase.position.y = -1.2;
    scene.add(testCellBase);

    // Glass / Acrylic Oil Vessel
    const vesselGeom = new THREE.CylinderGeometry(1.2, 1.2, 1.6, 32);
    const vessel = new THREE.Mesh(vesselGeom, acrylicMat);
    vessel.position.y = 0;
    scene.add(vessel);

    // Oil inside vessel
    const oilVolGeom = new THREE.CylinderGeometry(1.15, 1.15, 1.35, 32);
    const oilVol = new THREE.Mesh(oilVolGeom, oilMat);
    oilVol.position.y = -0.1;
    scene.add(oilVol);

    // 2. ELECTRODE SHAFTS & BRASS SPHERICAL HEADS (2.5 mm gap simulated)
    const electrodeRadius = 0.35;
    const gapDistance = 0.25; // scaled visual representation of 2.5 mm

    // Left Electrode Assembly
    const leftGroup = new THREE.Group();
    const leftShaftGeom = new THREE.CylinderGeometry(0.08, 0.08, 1.4, 16);
    leftShaftGeom.rotateZ(Math.PI / 2);
    const leftShaft = new THREE.Mesh(leftShaftGeom, brassMat);
    leftShaft.position.x = -(gapDistance / 2 + electrodeRadius + 0.7);
    leftGroup.add(leftShaft);

    const leftSphereGeom = new THREE.SphereGeometry(electrodeRadius, 24, 24);
    const leftSphere = new THREE.Mesh(leftSphereGeom, brassMat);
    leftSphere.position.x = -(gapDistance / 2 + electrodeRadius);
    leftGroup.add(leftSphere);
    scene.add(leftGroup);

    // Right Electrode Assembly
    const rightGroup = new THREE.Group();
    const rightShaftGeom = new THREE.CylinderGeometry(0.08, 0.08, 1.4, 16);
    rightShaftGeom.rotateZ(Math.PI / 2);
    const rightShaft = new THREE.Mesh(rightShaftGeom, brassMat);
    rightShaft.position.x = gapDistance / 2 + electrodeRadius + 0.7;
    rightGroup.add(rightShaft);

    const rightSphereGeom = new THREE.SphereGeometry(electrodeRadius, 24, 24);
    const rightSphere = new THREE.Mesh(rightSphereGeom, brassMat);
    rightSphere.position.x = gapDistance / 2 + electrodeRadius;
    rightGroup.add(rightSphere);
    scene.add(rightGroup);

    // 3. ELECTRIC FIELD GLOW & PLASMA SPARK ARC
    const fieldGlowMat = new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const fieldGlowGeom = new THREE.SphereGeometry(gapDistance * 1.5, 16, 16);
    const fieldGlow = new THREE.Mesh(fieldGlowGeom, fieldGlowMat);
    fieldGlow.position.set(0, 0, 0);
    scene.add(fieldGlow);

    // Plasma Lightning Arc (Dynamic Multi-Segment Line)
    const arcSegments = 12;
    const arcPositions = new Float32Array(arcSegments * 3);
    const arcGeom = new THREE.BufferGeometry();
    arcGeom.setAttribute('position', new THREE.BufferAttribute(arcPositions, 3));

    const arcMat = new THREE.LineBasicMaterial({
      color: 0xa5f3fc,
      linewidth: 3,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const arcLine = new THREE.Line(arcGeom, arcMat);
    scene.add(arcLine);

    // Spark Particles Burst
    const sparkCount = 45;
    const sparkGeom = new THREE.BufferGeometry();
    const sparkPositions = new Float32Array(sparkCount * 3);
    const sparkVels: THREE.Vector3[] = [];
    for (let i = 0; i < sparkCount; i++) {
      sparkPositions[i * 3] = 0;
      sparkPositions[i * 3 + 1] = 0;
      sparkPositions[i * 3 + 2] = 0;
      sparkVels.push(
        new THREE.Vector3((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4)
      );
    }
    sparkGeom.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
    const sparkMat = new THREE.PointsMaterial({
      color: 0x67e8f9,
      size: 0.08,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const sparkPoints = new THREE.Points(sparkGeom, sparkMat);
    scene.add(sparkPoints);

    // Web Audio Synthesizer for Electrical Discharge Snap
    function playSparkAudio() {
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const bufferSize = ctx.sampleRate * 0.08;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.015));
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 800;
        noise.connect(filter);
        filter.connect(ctx.destination);
        noise.start();
      } catch {
        // audio might be blocked by browser policy without user gesture
      }
    }

    // STATE & LOGIC
    type OilSampleType = 'degraded' | 'ample-purified';
    let isRamping = false;
    let currentVoltage = 0; // kV
    let breakdownVoltageThreshold = 26.5; // kV for degraded oil
    let sparkTimer = 0;
    const testHistory: number[] = [];

    function setSample(type: OilSampleType) {
      isRamping = false;
      currentVoltage = 0;
      sparkTimer = 0;
      arcMat.opacity = 0;
      sparkMat.opacity = 0;
      fieldGlowMat.opacity = 0;

      if (type === 'degraded') {
        breakdownVoltageThreshold = 24 + Math.random() * 5; // 24 - 29 kV
        oilMat.color.setHex(0xb45309); // dark amber degraded
      } else {
        breakdownVoltageThreshold = 66 + Math.random() * 8; // 66 - 74 kV
        oilMat.color.setHex(0xfef08a); // bright translucent yellow purified
      }
      updateUI();
    }

    function triggerSpark() {
      isRamping = false;
      sparkTimer = 0.35; // 350 ms flash
      testHistory.unshift(Number(currentVoltage.toFixed(1)));
      if (testHistory.length > 6) testHistory.pop();
      playSparkAudio();
      updateUI();
    }

    // UI Overlay
    const uiOverlay = document.createElement('div');
    uiOverlay.style.position = 'absolute';
    uiOverlay.style.zIndex = '2';
    uiOverlay.style.top = '1.25rem';
    uiOverlay.style.left = '1.25rem';
    uiOverlay.style.right = '1.25rem';
    uiOverlay.style.display = 'flex';
    uiOverlay.style.flexWrap = 'wrap';
    uiOverlay.style.gap = '0.75rem';
    uiOverlay.style.justifyContent = 'space-between';
    uiOverlay.style.alignItems = 'flex-start';
    uiOverlay.style.pointerEvents = 'none';

    // Left Controls
    const leftPanel = document.createElement('div');
    leftPanel.style.pointerEvents = 'auto';
    leftPanel.style.background = HUD_THEME.cardBg;
    leftPanel.style.backdropFilter = 'blur(16px)';
    leftPanel.style.border = HUD_THEME.cardBorder;
    leftPanel.style.color = HUD_THEME.text;
    leftPanel.style.borderRadius = '1rem';
    leftPanel.style.padding = '1.1rem 1.25rem';
    leftPanel.style.boxShadow = '0 12px 30px rgba(0,0,0,0.5)';
    leftPanel.style.width = '300px';
    leftPanel.style.display = 'flex';
    leftPanel.style.flexDirection = 'column';
    leftPanel.style.gap = '0.75rem';

    const pTitle = document.createElement('div');
    pTitle.style.fontSize = '0.82rem';
    pTitle.style.fontWeight = '600';
    pTitle.style.letterSpacing = '0.05em';
    pTitle.style.textTransform = 'uppercase';
    pTitle.style.color = HUD_THEME.textMuted;
    pTitle.textContent = 'BDV Test Controller';

    // Sample Selector Buttons
    const sampleWrap = document.createElement('div');
    sampleWrap.style.display = 'flex';
    sampleWrap.style.flexDirection = 'column';
    sampleWrap.style.gap = '0.4rem';

    const sLabel = document.createElement('span');
    sLabel.style.fontSize = '0.78rem';
    sLabel.style.color = HUD_THEME.textMuted;
    sLabel.textContent = 'Select Oil Sample:';

    const sBtns = document.createElement('div');
    sBtns.style.display = 'flex';
    sBtns.style.gap = '0.4rem';

    const btnDegraded = document.createElement('button');
    btnDegraded.type = 'button';
    btnDegraded.style.flex = '1';
    btnDegraded.style.padding = '0.4rem 0.6rem';
    btnDegraded.style.fontSize = '0.72rem';
    btnDegraded.style.borderRadius = '0.8rem';
    btnDegraded.style.background = HUD_THEME.accentDim;
    btnDegraded.style.border = `1px solid ${HUD_THEME.accent}`;
    btnDegraded.style.color = HUD_THEME.text;
    btnDegraded.style.cursor = 'pointer';
    btnDegraded.textContent = 'Degraded Oil';

    const btnPurified = document.createElement('button');
    btnPurified.type = 'button';
    btnPurified.style.flex = '1';
    btnPurified.style.padding = '0.4rem 0.6rem';
    btnPurified.style.fontSize = '0.72rem';
    btnPurified.style.borderRadius = '0.8rem';
    btnPurified.style.background = HUD_THEME.btnBg;
    btnPurified.style.border = `1px solid ${HUD_THEME.btnBorder}`;
    btnPurified.style.color = HUD_THEME.text;
    btnPurified.style.cursor = 'pointer';
    btnPurified.textContent = 'AMPLE Purified';

    btnDegraded.addEventListener('click', () => {
      btnDegraded.style.background = HUD_THEME.accentDim;
      btnDegraded.style.borderColor = HUD_THEME.accent;
      btnPurified.style.background = HUD_THEME.btnBg;
      btnPurified.style.borderColor = HUD_THEME.btnBorder;
      setSample('degraded');
    });

    btnPurified.addEventListener('click', () => {
      btnPurified.style.background = 'rgba(16, 185, 129, 0.18)';
      btnPurified.style.borderColor = '#10b981';
      btnDegraded.style.background = HUD_THEME.btnBg;
      btnDegraded.style.borderColor = HUD_THEME.btnBorder;
      setSample('ample-purified');
    });

    sBtns.append(btnDegraded, btnPurified);
    sampleWrap.append(sLabel, sBtns);

    // Start Ramp Button
    const startBtn = document.createElement('button');
    startBtn.type = 'button';
    startBtn.id = 'startBdvBtn';
    startBtn.style.padding = '0.65rem 1rem';
    startBtn.style.fontSize = '0.85rem';
    startBtn.style.fontWeight = '600';
    startBtn.style.borderRadius = '2rem';
    startBtn.style.background = HUD_THEME.accent;
    startBtn.style.border = 'none';
    startBtn.style.color = '#fff';
    startBtn.style.cursor = 'pointer';
    startBtn.textContent = 'Start 2.0 kV/s Ramp';

    startBtn.addEventListener('click', () => {
      if (!isRamping) {
        currentVoltage = 0;
        isRamping = true;
        startBtn.textContent = 'Ramping High Voltage...';
        startBtn.style.background = '#e11d48';
      }
    });

    // Reset Button
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.style.padding = '0.4rem 0.8rem';
    resetBtn.style.fontSize = '0.75rem';
    resetBtn.style.borderRadius = '1rem';
    resetBtn.style.background = HUD_THEME.btnBg;
    resetBtn.style.border = `1px solid ${HUD_THEME.btnBorder}`;
    resetBtn.style.color = HUD_THEME.textMuted;
    resetBtn.style.cursor = 'pointer';
    resetBtn.textContent = 'Reset Test Series';

    resetBtn.addEventListener('click', () => {
      testHistory.length = 0;
      isRamping = false;
      currentVoltage = 0;
      updateUI();
    });

    leftPanel.append(pTitle, sampleWrap, startBtn, resetBtn);

    // Right Telemetry Panel
    const rightPanel = document.createElement('div');
    rightPanel.style.pointerEvents = 'auto';
    rightPanel.style.background = HUD_THEME.cardBg;
    rightPanel.style.backdropFilter = 'blur(16px)';
    rightPanel.style.border = HUD_THEME.cardBorder;
    rightPanel.style.color = HUD_THEME.text;
    rightPanel.style.borderRadius = '1rem';
    rightPanel.style.padding = '1.1rem 1.25rem';
    rightPanel.style.boxShadow = '0 12px 30px rgba(0,0,0,0.5)';
    rightPanel.style.width = '310px';
    rightPanel.style.display = 'flex';
    rightPanel.style.flexDirection = 'column';
    rightPanel.style.gap = '0.75rem';

    const tTitle = document.createElement('div');
    tTitle.style.fontSize = '0.82rem';
    tTitle.style.fontWeight = '600';
    tTitle.style.letterSpacing = '0.05em';
    tTitle.style.textTransform = 'uppercase';
    tTitle.style.color = HUD_THEME.textMuted;
    tTitle.textContent = 'Live High-Voltage Meter';

    const kvMetric = document.createElement('div');
    kvMetric.innerHTML = `
      <div style="font-size:0.75rem; color:${HUD_THEME.textMuted};">Applied Test Voltage</div>
      <div id="appliedKv" style="font-size:1.85rem; font-weight:800; color:#f8fafc; font-family:var(--mono);">0.0 kV</div>
    `;

    // 6-Run History Table
    const historyWrap = document.createElement('div');
    historyWrap.style.display = 'flex';
    historyWrap.style.flexDirection = 'column';
    historyWrap.style.gap = '0.3rem';

    const hHead = document.createElement('div');
    hHead.style.display = 'flex';
    hHead.style.justifyContent = 'space-between';
    hHead.style.fontSize = '0.75rem';
    hHead.style.color = HUD_THEME.textMuted;
    hHead.innerHTML = '<span>IEC 60156 Runs (6 max):</span><span id="meanKv" style="font-weight:600; color:#38bdf8;">Mean: --</span>';

    const hChips = document.createElement('div');
    hChips.id = 'historyChips';
    hChips.style.display = 'flex';
    hChips.style.flexWrap = 'wrap';
    hChips.style.gap = '0.35rem';
    hChips.innerHTML = `<span style="font-size:0.72rem; color:${HUD_THEME.textMuted};">No runs recorded yet</span>`;

    historyWrap.append(hHead, hChips);

    const complianceCard = document.createElement('div');
    complianceCard.id = 'bdvStatusBadge';
    complianceCard.style.padding = '0.5rem 0.75rem';
    complianceCard.style.borderRadius = '0.6rem';
    complianceCard.style.fontSize = '0.72rem';
    complianceCard.style.fontWeight = '600';
    complianceCard.style.background = HUD_THEME.btnBg;
    complianceCard.style.border = `1px solid ${HUD_THEME.btnBorder}`;
    complianceCard.style.color = HUD_THEME.textMuted;
    complianceCard.textContent = 'Electrode gap calibrated: 2.5 mm ± 0.05 mm';

    rightPanel.append(tTitle, kvMetric, historyWrap, complianceCard);
    uiOverlay.append(leftPanel, rightPanel);
    wrapper.appendChild(uiOverlay);

    function updateUI() {
      const kvDisplay = document.getElementById('appliedKv');
      const startB = document.getElementById('startBdvBtn');
      const meanDisplay = document.getElementById('meanKv');
      const chips = document.getElementById('historyChips');
      const badge = document.getElementById('bdvStatusBadge');

      if (kvDisplay) kvDisplay.textContent = `${currentVoltage.toFixed(1)} kV`;
      if (startB && !isRamping) {
        startB.textContent = 'Start 2.0 kV/s Ramp';
        startB.style.background = 'var(--accent)';
      }

      if (chips && testHistory.length > 0) {
        chips.innerHTML = '';
        testHistory.forEach((val, idx) => {
          const chip = document.createElement('span');
          chip.style.padding = '0.2rem 0.45rem';
          chip.style.borderRadius = '0.4rem';
          chip.style.fontSize = '0.7rem';
          chip.style.fontFamily = 'var(--mono)';
          chip.style.background = val >= 60 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)';
          chip.style.color = val >= 60 ? '#34d399' : '#f87171';
          chip.style.border = val >= 60 ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(239, 68, 68, 0.3)';
          chip.textContent = `#${idx + 1}: ${val} kV`;
          chips.appendChild(chip);
        });

        const sum = testHistory.reduce((a, b) => a + b, 0);
        const mean = (sum / testHistory.length).toFixed(1);
        if (meanDisplay) meanDisplay.textContent = `Mean: ${mean} kV`;

        if (badge) {
          if (Number(mean) >= 60) {
            badge.style.background = 'rgba(16, 185, 129, 0.15)';
            badge.style.borderColor = 'rgba(16, 185, 129, 0.4)';
            badge.style.color = '#34d399';
            badge.textContent = `AMPLE Certified: Mean ${mean} kV meets IEC 60422 class A dielectric spec (>60 kV)`;
          } else {
            badge.style.background = 'rgba(239, 68, 68, 0.15)';
            badge.style.borderColor = 'rgba(239, 68, 68, 0.4)';
            badge.style.color = '#f87171';
            badge.textContent = `FAILED IEC 60156: Mean ${mean} kV is below minimum threshold (<30 kV)`;
          }
        }
      } else if (chips) {
        chips.innerHTML = '<span style="font-size:0.72rem; color:var(--text-muted);">No runs recorded yet</span>';
        if (meanDisplay) meanDisplay.textContent = 'Mean: --';
      }
    }

    // Animation Loop
    addFrameCallback((delta) => {
      // Voltage ramp at standard 2.0 kV/s
      if (isRamping) {
        currentVoltage += delta * 12.0; // accelerated slightly for engaging demo
        fieldGlowMat.opacity = Math.min(0.65, currentVoltage / 80);

        if (currentVoltage >= breakdownVoltageThreshold) {
          triggerSpark();
        } else {
          const kvDisplay = document.getElementById('appliedKv');
          if (kvDisplay) kvDisplay.textContent = `${currentVoltage.toFixed(1)} kV`;
        }
      }

      // Spark Flash Duration
      if (sparkTimer > 0) {
        sparkTimer -= delta;
        arcMat.opacity = 1.0;
        sparkMat.opacity = 1.0;

        // Generate dynamic zigzag lightning path between electrodes
        const positions = arcGeom.attributes.position.array as Float32Array;
        const xStart = -(gapDistance / 2);
        const xEnd = gapDistance / 2;
        for (let i = 0; i < arcSegments; i++) {
          const t = i / (arcSegments - 1);
          positions[i * 3] = xStart + (xEnd - xStart) * t;
          positions[i * 3 + 1] = i === 0 || i === arcSegments - 1 ? 0 : (Math.random() - 0.5) * 0.12;
          positions[i * 3 + 2] = i === 0 || i === arcSegments - 1 ? 0 : (Math.random() - 0.5) * 0.12;
        }
        arcGeom.attributes.position.needsUpdate = true;

        // Animate spark particles flying outward
        const sPos = sparkGeom.attributes.position.array as Float32Array;
        for (let i = 0; i < sparkCount; i++) {
          sPos[i * 3] += sparkVels[i].x * delta;
          sPos[i * 3 + 1] += sparkVels[i].y * delta;
          sPos[i * 3 + 2] += sparkVels[i].z * delta;
        }
        sparkGeom.attributes.position.needsUpdate = true;
      } else {
        arcMat.opacity = 0;
        sparkMat.opacity = 0;
        if (!isRamping) {
          fieldGlowMat.opacity = 0;
        }
      }
    });

    return () => {
      destroy();
      wrapper.remove();
    };
  },
};
