import * as THREE from 'three';
import { createThreeScene, HUD_THEME } from './threeUtils';
import type { VisualizerInstance } from './types';

export const visual2InductionFlux: VisualizerInstance = {
  id: 'visual-2-induction',
  title: '3D Electromagnetic Flux & AC Induction Engine',
  category: 'physics-induction',
  subtitle: 'Live simulation of magnetic flux channeling, Faraday EMF induction, and core saturation',
  description:
    'Witness how electrical energy transfers across magnetic flux without direct physical contact. Adjust the primary voltage, turns ratio, and line frequency to observe real-time secondary voltage transformation, flux density, and the onset of core magnetic saturation.',
  standards: ['IEC 60076-1', 'IEEE Std C57.12.90', 'Faraday-Lenz Law'],
  ampleService: 'Transformer Turns Ratio (TTR) Testing, No-Load Loss (Core Iron Loss) Measurement',
  mount: (container: HTMLElement) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'visual-canvas-wrap';
    wrapper.style.position = 'relative';
    wrapper.style.width = '100%';
    wrapper.style.height = '600px';
    wrapper.style.borderRadius = '1.5rem';
    wrapper.style.overflow = 'hidden';
    wrapper.style.background = HUD_THEME.stageBg('rgba(6, 182, 212, 0.14)');
    wrapper.style.border = '1px solid var(--hairline)';

    const canvasHost = document.createElement('div');
    canvasHost.style.position = 'relative';
    canvasHost.style.zIndex = '1';
    canvasHost.style.width = '100%';
    canvasHost.style.height = '100%';
    wrapper.appendChild(canvasHost);
    container.appendChild(wrapper);

    const { scene, controls, addFrameCallback, destroy } = createThreeScene(canvasHost, [0, 2.5, 7.5]);
    controls.target.set(0, 0, 0);

    // Materials
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.85,
      roughness: 0.35,
    });

    const coreSaturatedMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.6,
      metalness: 0.85,
      roughness: 0.35,
    });

    const primaryCopperMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.9,
      roughness: 0.25,
      emissive: 0xb45309,
      emissiveIntensity: 0.2,
    });

    const secondaryCopperMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      metalness: 0.9,
      roughness: 0.25,
      emissive: 0x0369a1,
      emissiveIntensity: 0.2,
    });

    // 1. RECTANGULAR FERROMAGNETIC CORE
    const coreGroup = new THREE.Group();
    const coreThickness = 0.5;
    const limbWidth = 0.6;
    const coreWidth = 4.2;
    const coreHeight = 3.2;

    // Left Limb (Primary)
    const leftLimbGeom = new THREE.BoxGeometry(limbWidth, coreHeight - limbWidth, coreThickness);
    const leftLimb = new THREE.Mesh(leftLimbGeom, coreMat);
    leftLimb.position.x = -coreWidth / 2 + limbWidth / 2;
    coreGroup.add(leftLimb);

    // Right Limb (Secondary)
    const rightLimbGeom = new THREE.BoxGeometry(limbWidth, coreHeight - limbWidth, coreThickness);
    const rightLimb = new THREE.Mesh(rightLimbGeom, coreMat);
    rightLimb.position.x = coreWidth / 2 - limbWidth / 2;
    coreGroup.add(rightLimb);

    // Bottom Yoke
    const bottomYokeGeom = new THREE.BoxGeometry(coreWidth, limbWidth, coreThickness);
    const bottomYoke = new THREE.Mesh(bottomYokeGeom, coreMat);
    bottomYoke.position.y = -coreHeight / 2 + limbWidth / 2;
    coreGroup.add(bottomYoke);

    // Top Yoke
    const topYokeGeom = new THREE.BoxGeometry(coreWidth, limbWidth, coreThickness);
    const topYoke = new THREE.Mesh(topYokeGeom, coreMat);
    topYoke.position.y = coreHeight / 2 - limbWidth / 2;
    coreGroup.add(topYoke);

    scene.add(coreGroup);

    // 2. PRIMARY COIL (Wrapped around Left Limb)
    const primaryCoilGroup = new THREE.Group();
    primaryCoilGroup.position.set(-coreWidth / 2 + limbWidth / 2, 0, 0);

    const primaryTurnsCount = 12;
    const coilRadius = 0.52;
    for (let i = 0; i < primaryTurnsCount; i++) {
      const y = -1.0 + (i * 2.0) / (primaryTurnsCount - 1);
      const turnGeom = new THREE.TorusGeometry(coilRadius, 0.05, 12, 32);
      turnGeom.rotateX(Math.PI / 2);
      const turn = new THREE.Mesh(turnGeom, primaryCopperMat);
      turn.position.y = y;
      primaryCoilGroup.add(turn);
    }
    scene.add(primaryCoilGroup);

    // 3. SECONDARY COIL (Wrapped around Right Limb - turns count updates dynamically)
    const secondaryCoilGroup = new THREE.Group();
    secondaryCoilGroup.position.set(coreWidth / 2 - limbWidth / 2, 0, 0);
    scene.add(secondaryCoilGroup);

    function buildSecondaryCoil(turns: number) {
      while (secondaryCoilGroup.children.length > 0) {
        const obj = secondaryCoilGroup.children[0] as THREE.Mesh;
        if (obj.geometry) obj.geometry.dispose();
        secondaryCoilGroup.remove(obj);
      }
      const count = Math.max(3, Math.min(24, turns));
      for (let i = 0; i < count; i++) {
        const y = -1.0 + (i * 2.0) / (count - 1);
        const turnGeom = new THREE.TorusGeometry(coilRadius, 0.05 + (12 / count) * 0.02, 12, 32);
        turnGeom.rotateX(Math.PI / 2);
        const turn = new THREE.Mesh(turnGeom, secondaryCopperMat);
        turn.position.y = y;
        secondaryCoilGroup.add(turn);
      }
    }
    buildSecondaryCoil(6);

    // 4. ANIMATED MAGNETIC FLUX PARTICLES (Traversing the closed rectangular core circuit)
    // Core loop path coordinates
    const halfW = coreWidth / 2 - limbWidth / 2;
    const halfH = coreHeight / 2 - limbWidth / 2;
    const perimeter = 2 * (2 * halfW + 2 * halfH);

    // Spline-like particle loop
    function getCoreLoopPoint(t: number): THREE.Vector3 {
      // t is normalized 0 -> 1 along rectangular path
      const d = (t % 1) * perimeter;
      const leg1 = 2 * halfH; // Up left limb
      const leg2 = leg1 + 2 * halfW; // Right across top yoke
      const leg3 = leg2 + 2 * halfH; // Down right limb

      if (d < leg1) {
        // -halfW, from -halfH to +halfH
        return new THREE.Vector3(-halfW, -halfH + d, (Math.random() - 0.5) * 0.2);
      } else if (d < leg2) {
        // +halfH, from -halfW to +halfW
        return new THREE.Vector3(-halfW + (d - leg1), halfH, (Math.random() - 0.5) * 0.2);
      } else if (d < leg3) {
        // +halfW, from +halfH to -halfH
        return new THREE.Vector3(halfW, halfH - (d - leg2), (Math.random() - 0.5) * 0.2);
      } else {
        // -halfH, from +halfW to -halfW
        return new THREE.Vector3(halfW - (d - leg3), -halfH, (Math.random() - 0.5) * 0.2);
      }
    }

    const particleCount = 280;
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleT = new Float32Array(particleCount);
    const particleVel = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      particleT[i] = Math.random();
      particleVel[i] = 0.08 + Math.random() * 0.04;
      const pt = getCoreLoopPoint(particleT[i]);
      particlePositions[i * 3] = pt.x;
      particlePositions[i * 3 + 1] = pt.y;
      particlePositions[i * 3 + 2] = pt.z;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

    const particleMaterial = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.12,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });

    const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particleSystem);

    // PARAMETERS & TELEMETRY
    let v1 = 11000; // Primary voltage (V)
    let n1 = 1200; // Primary turns
    let n2 = 400; // Secondary turns (3:1 step down)
    let freq = 50; // Hz
    let isSaturated = false;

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
    leftPanel.style.gap = '0.85rem';

    const pTitle = document.createElement('div');
    pTitle.style.fontSize = '0.82rem';
    pTitle.style.fontWeight = '600';
    pTitle.style.letterSpacing = '0.05em';
    pTitle.style.textTransform = 'uppercase';
    pTitle.style.color = HUD_THEME.textMuted;
    pTitle.textContent = 'Induction Controls';

    // Primary Voltage Slider
    const v1Row = document.createElement('div');
    v1Row.style.display = 'flex';
    v1Row.style.flexDirection = 'column';
    v1Row.style.gap = '0.3rem';

    const v1LabelRow = document.createElement('div');
    v1LabelRow.style.display = 'flex';
    v1LabelRow.style.justifyContent = 'space-between';
    v1LabelRow.style.fontSize = '0.82rem';
    v1LabelRow.style.color = HUD_THEME.text;
    v1LabelRow.innerHTML = '<span>Primary Voltage (V₁)</span><strong id="v1Val" style="color:#fbbf24;">11,000 V</strong>';

    const v1Slider = document.createElement('input');
    v1Slider.type = 'range';
    v1Slider.min = '400';
    v1Slider.max = '33000';
    v1Slider.step = '100';
    v1Slider.value = '11000';
    v1Slider.style.accentColor = '#d97706';
    v1Slider.style.cursor = 'pointer';

    v1Row.append(v1LabelRow, v1Slider);

    // Turns Ratio Preset Buttons
    const ratioRow = document.createElement('div');
    ratioRow.style.display = 'flex';
    ratioRow.style.flexDirection = 'column';
    ratioRow.style.gap = '0.4rem';

    const ratioLabel = document.createElement('span');
    ratioLabel.style.fontSize = '0.82rem';
    ratioLabel.style.color = HUD_THEME.text;
    ratioLabel.textContent = 'Turns Ratio (N₁ : N₂)';

    const ratioPillWrap = document.createElement('div');
    ratioPillWrap.style.display = 'flex';
    ratioPillWrap.style.gap = '0.4rem';

    const ratios = [
      { label: '3:1 Step-Down', n1: 1200, n2: 400, coilTurns: 4 },
      { label: '1:1 Isolation', n1: 1000, n2: 1000, coilTurns: 12 },
      { label: '1:2.5 Step-Up', n1: 600, n2: 1500, coilTurns: 20 },
    ];

    ratios.forEach((r, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.style.flex = '1';
      btn.style.padding = '0.35rem 0.4rem';
      btn.style.fontSize = '0.72rem';
      btn.style.borderRadius = '0.8rem';
      btn.style.background = idx === 0 ? HUD_THEME.accentDim : HUD_THEME.btnBg;
      btn.style.border = idx === 0 ? `1px solid ${HUD_THEME.accent}` : `1px solid ${HUD_THEME.btnBorder}`;
      btn.style.color = HUD_THEME.text;
      btn.style.cursor = 'pointer';
      btn.textContent = r.label;

      btn.addEventListener('click', () => {
        n1 = r.n1;
        n2 = r.n2;
        buildSecondaryCoil(r.coilTurns);
        ratioPillWrap.querySelectorAll('button').forEach((b) => {
          b.style.background = HUD_THEME.btnBg;
          b.style.borderColor = HUD_THEME.btnBorder;
        });
        btn.style.background = HUD_THEME.accentDim;
        btn.style.borderColor = HUD_THEME.accent;
        updateMath();
      });

      ratioPillWrap.appendChild(btn);
    });

    ratioRow.append(ratioLabel, ratioPillWrap);

    // Frequency Slider
    const freqRow = document.createElement('div');
    freqRow.style.display = 'flex';
    freqRow.style.flexDirection = 'column';
    freqRow.style.gap = '0.3rem';

    const freqLabelRow = document.createElement('div');
    freqLabelRow.style.display = 'flex';
    freqLabelRow.style.justifyContent = 'space-between';
    freqLabelRow.style.fontSize = '0.82rem';
    freqLabelRow.style.color = HUD_THEME.text;
    freqLabelRow.innerHTML = '<span>AC Frequency (f)</span><strong id="freqVal" style="color:#f8fafc;">50 Hz</strong>';

    const freqSlider = document.createElement('input');
    freqSlider.type = 'range';
    freqSlider.min = '20';
    freqSlider.max = '100';
    freqSlider.value = '50';
    freqSlider.style.accentColor = HUD_THEME.accent;
    freqSlider.style.cursor = 'pointer';

    freqRow.append(freqLabelRow, freqSlider);

    leftPanel.append(pTitle, v1Row, ratioRow, freqRow);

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
    rightPanel.style.width = '300px';
    rightPanel.style.display = 'flex';
    rightPanel.style.flexDirection = 'column';
    rightPanel.style.gap = '0.75rem';

    const tTitle = document.createElement('div');
    tTitle.style.fontSize = '0.82rem';
    tTitle.style.fontWeight = '600';
    tTitle.style.letterSpacing = '0.05em';
    tTitle.style.textTransform = 'uppercase';
    tTitle.style.color = HUD_THEME.textMuted;
    tTitle.textContent = 'Electromagnetic Readouts';

    const v2Metric = document.createElement('div');
    v2Metric.innerHTML = `
      <div style="font-size:0.75rem; color:${HUD_THEME.textMuted};">Induced Secondary Voltage (V₂)</div>
      <div id="v2Val" style="font-size:1.45rem; font-weight:700; color:#38bdf8; font-family:var(--mono);">3,667 V</div>
    `;

    const fluxMetric = document.createElement('div');
    fluxMetric.innerHTML = `
      <div style="font-size:0.75rem; color:${HUD_THEME.textMuted};">Max Core Flux Density (B_max)</div>
      <div id="bVal" style="font-size:1.15rem; font-weight:600; color:#f8fafc; font-family:var(--mono);">1.42 Tesla</div>
    `;

    const saturationAlert = document.createElement('div');
    saturationAlert.id = 'satAlert';
    saturationAlert.style.padding = '0.45rem 0.65rem';
    saturationAlert.style.borderRadius = '0.6rem';
    saturationAlert.style.fontSize = '0.75rem';
    saturationAlert.style.fontWeight = '600';
    saturationAlert.style.background = 'rgba(34, 197, 94, 0.14)';
    saturationAlert.style.border = '1px solid rgba(34, 197, 94, 0.35)';
    saturationAlert.style.color = '#4ade80';
    saturationAlert.textContent = 'Normal Flux: Core in linear hysteresis band';

    const ampleCard = document.createElement('div');
    ampleCard.style.padding = '0.55rem 0.75rem';
    ampleCard.style.borderRadius = '0.6rem';
    ampleCard.style.background = 'rgba(255, 59, 29, 0.12)';
    ampleCard.style.border = '1px solid rgba(255, 59, 29, 0.32)';
    ampleCard.style.fontSize = '0.72rem';
    ampleCard.style.color = '#e2e8f0';
    ampleCard.style.lineHeight = '1.4';
    ampleCard.innerHTML =
      '<strong>AMPLE TTR Service:</strong> We measure actual turns ratio on all tap positions to detect winding deformation or turn-to-turn short circuits per IEC 60076-1.';

    rightPanel.append(tTitle, v2Metric, fluxMetric, saturationAlert, ampleCard);
    uiOverlay.append(leftPanel, rightPanel);
    wrapper.appendChild(uiOverlay);

    function updateMath() {
      const v2 = (v1 * (n2 / n1));
      const v1Display = document.getElementById('v1Val');
      const v2Display = document.getElementById('v2Val');
      const bDisplay = document.getElementById('bVal');
      const freqDisplay = document.getElementById('freqVal');
      const satDisplay = document.getElementById('satAlert');

      if (v1Display) v1Display.textContent = `${v1.toLocaleString()} V`;
      if (v2Display) v2Display.textContent = `${Math.round(v2).toLocaleString()} V`;
      if (freqDisplay) freqDisplay.textContent = `${freq} Hz`;

      // Flux density B = V1 / (4.44 * f * N1 * Area)
      // Normalized simulation area so nominal 11kV, 50Hz, 1200 turns gives ~1.42 T
      const bMax = (v1 / (n1 * freq)) * 6.45;
      if (bDisplay) bDisplay.textContent = `${bMax.toFixed(2)} Tesla`;

      if (bMax > 1.75) {
        isSaturated = true;
        if (satDisplay) {
          satDisplay.style.background = 'rgba(239, 68, 68, 0.18)';
          satDisplay.style.borderColor = 'rgba(239, 68, 68, 0.5)';
          satDisplay.style.color = '#f87171';
          satDisplay.textContent = 'CORE SATURATED: Severe eddy currents & overheating risk!';
        }
        leftLimb.material = coreSaturatedMat;
        rightLimb.material = coreSaturatedMat;
        bottomYoke.material = coreSaturatedMat;
        topYoke.material = coreSaturatedMat;
        particleMaterial.color.setHex(0xef4444);
      } else {
        isSaturated = false;
        if (satDisplay) {
          satDisplay.style.background = 'rgba(34, 197, 94, 0.12)';
          satDisplay.style.borderColor = 'rgba(34, 197, 94, 0.3)';
          satDisplay.style.color = '#4ade80';
          satDisplay.textContent = 'Normal Flux: Core within linear hysteresis band';
        }
        leftLimb.material = coreMat;
        rightLimb.material = coreMat;
        bottomYoke.material = coreMat;
        topYoke.material = coreMat;
        particleMaterial.color.setHex(0x38bdf8);
      }
    }

    v1Slider.addEventListener('input', () => {
      v1 = parseInt(v1Slider.value, 10);
      updateMath();
    });

    freqSlider.addEventListener('input', () => {
      freq = parseInt(freqSlider.value, 10);
      updateMath();
    });

    // Animation Loop
    addFrameCallback((delta, time) => {
      // Rotate core slowly
      coreGroup.rotation.y = Math.sin(time * 0.2) * 0.12;
      primaryCoilGroup.rotation.y = coreGroup.rotation.y;
      secondaryCoilGroup.rotation.y = coreGroup.rotation.y;
      particleSystem.rotation.y = coreGroup.rotation.y;

      // Primary & Secondary Coil AC pulsation
      const acPhase = Math.sin(time * (freq * 0.15));
      primaryCopperMat.emissiveIntensity = 0.2 + Math.abs(acPhase) * 0.6;
      secondaryCopperMat.emissiveIntensity = 0.2 + Math.abs(acPhase) * (n2 / n1) * 0.6;

      // Update flux particle positions along closed loop
      const positions = particleGeometry.attributes.position.array as Float32Array;
      const speedMultiplier = (freq / 50) * (isSaturated ? 2.2 : 1.2);

      for (let i = 0; i < particleCount; i++) {
        particleT[i] = (particleT[i] + delta * particleVel[i] * speedMultiplier) % 1.0;
        const pt = getCoreLoopPoint(particleT[i]);
        positions[i * 3] = pt.x;
        positions[i * 3 + 1] = pt.y;
        positions[i * 3 + 2] = pt.z;
      }
      particleGeometry.attributes.position.needsUpdate = true;
    });

    return () => {
      destroy();
      wrapper.remove();
    };
  },
};
