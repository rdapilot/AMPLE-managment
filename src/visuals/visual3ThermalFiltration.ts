import * as THREE from 'three';
import { createThreeScene, HUD_THEME } from './threeUtils';
import type { VisualizerInstance } from './types';

export const visual3ThermalFiltration: VisualizerInstance = {
  id: 'visual-3-thermal',
  title: '3D Thermal Convection & AMPLE Mobile Oil Filtration Simulator',
  category: 'thermal-fluid',
  subtitle: 'Buoyancy-driven cooling dynamics and on-site vacuum oil purification in action',
  description:
    'Explore natural oil circulation (ONAN) inside a working transformer. Toggle AMPLE Mobile Filtration Mode to connect the vacuum dehydration plant, watch contaminated moisture and sludge extract from the bottom valve, and witness dielectric breakdown voltage restore to peak utility grade.',
  standards: ['IEC 60422', 'IEEE Std C57.106', 'IEC 60296'],
  ampleService: 'Transformer Oil Filtration, Vacuum Dehydration, Degassing & Dielectric Restoration',
  mount: (container: HTMLElement) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'visual-canvas-wrap';
    wrapper.style.position = 'relative';
    wrapper.style.width = '100%';
    wrapper.style.height = '620px';
    wrapper.style.borderRadius = '1.5rem';
    wrapper.style.overflow = 'hidden';
    wrapper.style.background = HUD_THEME.stageBg('rgba(245, 158, 11, 0.12)');
    wrapper.style.border = '1px solid var(--hairline)';

    const canvasHost = document.createElement('div');
    canvasHost.style.position = 'relative';
    canvasHost.style.zIndex = '1';
    canvasHost.style.width = '100%';
    canvasHost.style.height = '100%';
    wrapper.appendChild(canvasHost);
    container.appendChild(wrapper);

    const { scene, camera, controls, addFrameCallback, destroy } = createThreeScene(canvasHost, [4.8, 3.2, 7.2]);
    controls.target.set(0, 0.2, 0);

    // Materials
    const glassTankMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      metalness: 0.1,
      roughness: 0.15,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    });

    const steelDarkMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.85,
      roughness: 0.35,
    });

    const hotCopperMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      emissive: 0xb45309,
      emissiveIntensity: 0.5,
      metalness: 0.8,
      roughness: 0.3,
    });

    const hoseYellowMat = new THREE.MeshStandardMaterial({
      color: 0xeab308,
      roughness: 0.45,
      metalness: 0.1,
    });

    // 1. TRANSFORMER TANK (Transparent Cutaway)
    const tankWidth = 3.2;
    const tankHeight = 2.4;
    const tankDepth = 1.8;

    const tankGeom = new THREE.BoxGeometry(tankWidth, tankHeight, tankDepth);
    const tankMesh = new THREE.Mesh(tankGeom, glassTankMat);
    scene.add(tankMesh);

    // Tank Frame Edges
    const frameGeom = new THREE.BoxGeometry(tankWidth + 0.05, 0.1, tankDepth + 0.05);
    const frameTop = new THREE.Mesh(frameGeom, steelDarkMat);
    frameTop.position.y = tankHeight / 2;
    const frameBottom = new THREE.Mesh(frameGeom, steelDarkMat);
    frameBottom.position.y = -tankHeight / 2;
    scene.add(frameTop, frameBottom);

    // 2. CENTRAL WINDING COILS (Heat Sources)
    const coilsGroup = new THREE.Group();
    for (const x of [-0.85, 0, 0.85]) {
      const coilGeom = new THREE.CylinderGeometry(0.32, 0.32, 1.4, 24);
      const coil = new THREE.Mesh(coilGeom, hotCopperMat);
      coil.position.set(x, 0, 0);
      coilsGroup.add(coil);
    }
    scene.add(coilsGroup);

    // 3. RADIATOR COOLING FIN BANK (Mounted on Right Side)
    const radGroup = new THREE.Group();
    radGroup.position.set(tankWidth / 2 + 0.65, 0, 0);

    const radFinsCount = 7;
    const radFinSpacing = 0.22;
    for (let i = 0; i < radFinsCount; i++) {
      const z = -((radFinsCount - 1) * radFinSpacing) / 2 + i * radFinSpacing;
      const finGeom = new THREE.BoxGeometry(0.04, 1.6, 0.18);
      const fin = new THREE.Mesh(finGeom, steelDarkMat);
      fin.position.set(0, 0, z);
      radGroup.add(fin);
    }

    // Top Header & Bottom Header Pipes
    for (const y of [0.75, -0.75]) {
      const headerGeom = new THREE.CylinderGeometry(0.07, 0.07, 1.5, 16);
      headerGeom.rotateX(Math.PI / 2);
      const header = new THREE.Mesh(headerGeom, steelDarkMat);
      header.position.y = y;
      radGroup.add(header);

      const connGeom = new THREE.CylinderGeometry(0.06, 0.06, 0.65, 12);
      connGeom.rotateZ(Math.PI / 2);
      const conn = new THREE.Mesh(connGeom, steelDarkMat);
      conn.position.set(-0.35, y, 0);
      radGroup.add(conn);
    }
    scene.add(radGroup);

    // 4. THERMAL FLUID CONVECTION PARTICLES
    const particleCount = 350;
    const fluidGeom = new THREE.BufferGeometry();
    const fluidPositions = new Float32Array(particleCount * 3);
    const fluidColors = new Float32Array(particleCount * 3);

    // Particle state tracking
    interface FluidParticle {
      x: number;
      y: number;
      z: number;
      state: 'rising-core' | 'top-header' | 'sinking-rad' | 'bottom-return';
      speed: number;
    }
    const particles: FluidParticle[] = [];

    const colorHot = new THREE.Color(0xef4444); // 75°C Red
    const colorWarm = new THREE.Color(0xf59e0b); // 60°C Orange
    const colorCool = new THREE.Color(0x0284c7); // 40°C Blue

    for (let i = 0; i < particleCount; i++) {
      const stateRandom = Math.random();
      let state: FluidParticle['state'] = 'rising-core';
      let x = (Math.random() - 0.5) * 1.8;
      let y = (Math.random() - 0.5) * 1.6;
      let z = (Math.random() - 0.5) * 1.2;

      if (stateRandom > 0.65) {
        state = 'sinking-rad';
        x = tankWidth / 2 + 0.65 + (Math.random() - 0.5) * 0.15;
        z = (Math.random() - 0.5) * 1.2;
      }

      particles.push({
        x,
        y,
        z,
        state,
        speed: 0.4 + Math.random() * 0.35,
      });

      fluidPositions[i * 3] = x;
      fluidPositions[i * 3 + 1] = y;
      fluidPositions[i * 3 + 2] = z;

      fluidColors[i * 3] = colorWarm.r;
      fluidColors[i * 3 + 1] = colorWarm.g;
      fluidColors[i * 3 + 2] = colorWarm.b;
    }

    fluidGeom.setAttribute('position', new THREE.BufferAttribute(fluidPositions, 3));
    fluidGeom.setAttribute('color', new THREE.BufferAttribute(fluidColors, 3));

    const fluidMat = new THREE.PointsMaterial({
      size: 0.11,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });
    const fluidSystem = new THREE.Points(fluidGeom, fluidMat);
    scene.add(fluidSystem);

    // 5. AMPLE MOBILE VACUUM FILTRATION PLANT (Appears on left in Filtration Mode)
    const filtrationGroup = new THREE.Group();
    filtrationGroup.position.set(-3.2, -0.2, 0);

    // Machine Trailer Body
    const trailerBodyGeom = new THREE.BoxGeometry(1.6, 1.4, 1.2);
    const trailerMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, metalness: 0.8, roughness: 0.3 });
    const trailer = new THREE.Mesh(trailerBodyGeom, trailerMat);
    trailer.position.y = -0.1;
    filtrationGroup.add(trailer);

    // Vacuum Degassing Column (Glass cylinder on trailer)
    const vacColGeom = new THREE.CylinderGeometry(0.24, 0.24, 1.1, 24);
    const vacColMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.38,
      roughness: 0.15,
      depthWrite: false,
    });
    const vacCol = new THREE.Mesh(vacColGeom, vacColMat);
    vacCol.position.set(-0.3, 0.85, 0);
    filtrationGroup.add(vacCol);

    // Micron Filter Cartridges
    for (const z of [-0.25, 0.25]) {
      const cartGeom = new THREE.CylinderGeometry(0.12, 0.12, 0.75, 16);
      const cart = new THREE.Mesh(cartGeom, steelDarkMat);
      cart.position.set(0.35, 0.7, z);
      filtrationGroup.add(cart);
    }

    // Flexible Heavy-Duty Hoses
    // Bottom suction hose: from transformer drain valve (-1.4, -1.0, 0.8) to filtration unit
    const suctionCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.4, -1.0, 0.8),
      new THREE.Vector3(-2.2, -1.3, 0.6),
      new THREE.Vector3(-2.8, -0.6, 0.4),
    ]);
    const suctionGeom = new THREE.TubeGeometry(suctionCurve, 24, 0.045, 8, false);
    const suctionHose = new THREE.Mesh(suctionGeom, hoseYellowMat);
    filtrationGroup.add(suctionHose);

    // Return discharge hose: from filtration unit up to top header (-1.4, 1.0, 0.4)
    const returnCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.8, 0.4, -0.4),
      new THREE.Vector3(-2.2, 1.2, -0.2),
      new THREE.Vector3(-1.4, 1.0, 0.4),
    ]);
    const returnGeom = new THREE.TubeGeometry(returnCurve, 24, 0.045, 8, false);
    const returnHose = new THREE.Mesh(returnGeom, hoseYellowMat);
    filtrationGroup.add(returnHose);

    filtrationGroup.visible = false;
    scene.add(filtrationGroup);

    // SIMULATION STATE
    let isFiltrationActive = false;
    let filtrationProgress = 0.0; // 0 to 1

    // Telemetry & Controls UI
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

    // Left Control Panel
    const leftPanel = document.createElement('div');
    leftPanel.style.pointerEvents = 'auto';
    leftPanel.style.background = HUD_THEME.cardBg;
    leftPanel.style.backdropFilter = 'blur(16px)';
    leftPanel.style.border = HUD_THEME.cardBorder;
    leftPanel.style.color = HUD_THEME.text;
    leftPanel.style.borderRadius = '1rem';
    leftPanel.style.padding = '1.1rem 1.25rem';
    leftPanel.style.boxShadow = '0 12px 30px rgba(0,0,0,0.5)';
    leftPanel.style.width = '310px';
    leftPanel.style.display = 'flex';
    leftPanel.style.flexDirection = 'column';
    leftPanel.style.gap = '0.75rem';

    const pTitle = document.createElement('div');
    pTitle.style.fontSize = '0.82rem';
    pTitle.style.fontWeight = '600';
    pTitle.style.letterSpacing = '0.05em';
    pTitle.style.textTransform = 'uppercase';
    pTitle.style.color = HUD_THEME.textMuted;
    pTitle.textContent = 'Cooling & Oil Filtration Mode';

    // Toggle Filtration Button
    const filterBtn = document.createElement('button');
    filterBtn.type = 'button';
    filterBtn.style.padding = '0.6rem 1rem';
    filterBtn.style.fontSize = '0.85rem';
    filterBtn.style.fontWeight = '600';
    filterBtn.style.borderRadius = '2rem';
    filterBtn.style.background = 'rgba(245, 158, 11, 0.15)';
    filterBtn.style.border = '1px solid #f59e0b';
    filterBtn.style.color = '#fbbf24';
    filterBtn.style.cursor = 'pointer';
    filterBtn.style.transition = 'all 0.2s ease';
    filterBtn.textContent = 'Connect AMPLE Mobile Filtration Unit';

    const desc = document.createElement('p');
    desc.style.fontSize = '0.78rem';
    desc.style.color = HUD_THEME.textMuted;
    desc.style.lineHeight = '1.45';
    desc.textContent =
      'Natural convection circulates warm oil (red) through radiators to cool (blue). Turn on filtration to see mobile vacuum dehydration purify degraded dielectric oil on-site.';

    // Progress Bar (when filtration is active)
    const progressWrap = document.createElement('div');
    progressWrap.id = 'filterProgressWrap';
    progressWrap.style.display = 'none';
    progressWrap.style.flexDirection = 'column';
    progressWrap.style.gap = '0.35rem';

    const progressLabel = document.createElement('div');
    progressLabel.style.display = 'flex';
    progressLabel.style.justifyContent = 'space-between';
    progressLabel.style.fontSize = '0.75rem';
    progressLabel.style.color = HUD_THEME.text;
    progressLabel.innerHTML = '<span>Purification Cycle</span><strong id="filterProgPct" style="color:#10b981;">0%</strong>';

    const progressBarBg = document.createElement('div');
    progressBarBg.style.width = '100%';
    progressBarBg.style.height = '6px';
    progressBarBg.style.background = 'rgba(255,255,255,0.08)';
    progressBarBg.style.borderRadius = '3px';
    progressBarBg.style.overflow = 'hidden';

    const progressBarFill = document.createElement('div');
    progressBarFill.id = 'filterProgBar';
    progressBarFill.style.width = '0%';
    progressBarFill.style.height = '100%';
    progressBarFill.style.background = 'linear-gradient(90deg, #f59e0b, #10b981)';
    progressBarBg.appendChild(progressBarFill);

    progressWrap.append(progressLabel, progressBarBg);

    leftPanel.append(pTitle, filterBtn, desc, progressWrap);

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
    rightPanel.style.width = '290px';
    rightPanel.style.display = 'flex';
    rightPanel.style.flexDirection = 'column';
    rightPanel.style.gap = '0.75rem';

    const tTitle = document.createElement('div');
    tTitle.style.fontSize = '0.82rem';
    tTitle.style.fontWeight = '600';
    tTitle.style.letterSpacing = '0.05em';
    tTitle.style.textTransform = 'uppercase';
    tTitle.style.color = HUD_THEME.textMuted;
    tTitle.textContent = 'Dielectric Oil Health Metrics';

    const metricBdv = document.createElement('div');
    metricBdv.innerHTML = `
      <div style="font-size:0.75rem; color:${HUD_THEME.textMuted};">Breakdown Voltage (BDV)</div>
      <div id="bdvVal" style="font-size:1.35rem; font-weight:700; color:#ef4444; font-family:var(--mono);">28.4 kV (Fail)</div>
    `;

    const metricMoisture = document.createElement('div');
    metricMoisture.innerHTML = `
      <div style="font-size:0.75rem; color:${HUD_THEME.textMuted};">Water / Moisture Content</div>
      <div id="ppmVal" style="font-size:1.1rem; font-weight:600; color:#f8fafc; font-family:var(--mono);">46 ppm (High)</div>
    `;

    const metricGas = document.createElement('div');
    metricGas.innerHTML = `
      <div style="font-size:0.75rem; color:${HUD_THEME.textMuted};">Total Dissolved Gas</div>
      <div id="gasVal" style="font-size:1.1rem; font-weight:600; color:#f8fafc; font-family:var(--mono);">2.9% by volume</div>
    `;

    const standardBadge = document.createElement('div');
    standardBadge.id = 'oilStdBadge';
    standardBadge.style.padding = '0.45rem 0.65rem';
    standardBadge.style.borderRadius = '0.6rem';
    standardBadge.style.fontSize = '0.72rem';
    standardBadge.style.fontWeight = '600';
    standardBadge.style.background = 'rgba(239, 68, 68, 0.15)';
    standardBadge.style.border = '1px solid rgba(239, 68, 68, 0.4)';
    standardBadge.style.color = '#f87171';
    standardBadge.textContent = 'IEC 60422 Action Required: Moisture exceeds 25 ppm threshold';

    rightPanel.append(tTitle, metricBdv, metricMoisture, metricGas, standardBadge);
    uiOverlay.append(leftPanel, rightPanel);
    wrapper.appendChild(uiOverlay);

    filterBtn.addEventListener('click', () => {
      isFiltrationActive = !isFiltrationActive;
      filtrationGroup.visible = isFiltrationActive;
      progressWrap.style.display = isFiltrationActive ? 'flex' : 'none';

      if (isFiltrationActive) {
        filterBtn.textContent = 'Disconnect Filtration Plant';
        filterBtn.style.background = 'rgba(16, 185, 129, 0.15)';
        filterBtn.style.borderColor = '#10b981';
        filterBtn.style.color = '#34d399';
        camera.position.set(2.0, 3.5, 9.5);
      } else {
        filterBtn.textContent = 'Connect AMPLE Mobile Filtration Unit';
        filterBtn.style.background = 'rgba(245, 158, 11, 0.15)';
        filterBtn.style.borderColor = '#f59e0b';
        filterBtn.style.color = '#fbbf24';
        filtrationProgress = 0.0;
        updateMetrics();
      }
    });

    function updateMetrics() {
      const bdvDisplay = document.getElementById('bdvVal');
      const ppmDisplay = document.getElementById('ppmVal');
      const gasDisplay = document.getElementById('gasVal');
      const badge = document.getElementById('oilStdBadge');
      const progPct = document.getElementById('filterProgPct');
      const progBar = document.getElementById('filterProgBar');

      // Interpolate metrics from degraded (prog=0) to pristine (prog=1)
      const bdv = 28.4 + filtrationProgress * (74.2 - 28.4);
      const ppm = Math.round(46 - filtrationProgress * (46 - 8));
      const gas = (2.9 - filtrationProgress * (2.9 - 0.15)).toFixed(2);

      if (bdvDisplay) {
        bdvDisplay.textContent = `${bdv.toFixed(1)} kV ${bdv >= 60 ? '(Optimal)' : bdv >= 40 ? '(Acceptable)' : '(Fail)'}`;
        bdvDisplay.style.color = bdv >= 60 ? '#10b981' : bdv >= 40 ? '#f59e0b' : '#ef4444';
      }
      if (ppmDisplay) {
        ppmDisplay.textContent = `${ppm} ppm ${ppm <= 15 ? '(Safe)' : '(High)'}`;
      }
      if (gasDisplay) {
        gasDisplay.textContent = `${gas}% by volume`;
      }
      if (progPct) {
        progPct.textContent = `${Math.round(filtrationProgress * 100)}%`;
      }
      if (progBar) {
        progBar.style.width = `${Math.round(filtrationProgress * 100)}%`;
      }

      if (badge) {
        if (filtrationProgress > 0.85) {
          badge.style.background = 'rgba(16, 185, 129, 0.15)';
          badge.style.borderColor = 'rgba(16, 185, 129, 0.4)';
          badge.style.color = '#34d399';
          badge.textContent = 'IEC 60422 Compliant: Pristine dielectric strength (>70 kV)';
        } else {
          badge.style.background = 'rgba(239, 68, 68, 0.15)';
          badge.style.borderColor = 'rgba(239, 68, 68, 0.4)';
          badge.style.color = '#f87171';
          badge.textContent = 'IEC 60422 Action Required: Moisture exceeds 25 ppm threshold';
        }
      }
    }

    // Animation Loop
    addFrameCallback((delta) => {
      if (isFiltrationActive && filtrationProgress < 1.0) {
        filtrationProgress = Math.min(1.0, filtrationProgress + delta * 0.05);
        updateMetrics();
      }

      const positions = fluidGeom.attributes.position.array as Float32Array;
      const colors = fluidGeom.attributes.color.array as Float32Array;

      for (let i = 0; i < particleCount; i++) {
        const p = particles[i];

        switch (p.state) {
          case 'rising-core':
            p.y += delta * p.speed * 1.2;
            if (p.y > 0.8) {
              p.state = 'top-header';
            }
            break;

          case 'top-header':
            p.x += delta * p.speed * 1.5;
            if (p.x > tankWidth / 2 + 0.6) {
              p.state = 'sinking-rad';
            }
            break;

          case 'sinking-rad':
            p.y -= delta * p.speed * 1.1;
            if (p.y < -0.8) {
              p.state = 'bottom-return';
            }
            break;

          case 'bottom-return':
            p.x -= delta * p.speed * 1.5;
            if (p.x < 0) {
              p.state = 'rising-core';
            }
            break;
        }

        // Color gradient based on vertical temperature
        // Bottom = Cool blue (40°C), Top = Hot red (75°C)
        const tNorm = THREE.MathUtils.clamp((p.y + 0.8) / 1.6, 0, 1);
        const c = tNorm > 0.5 ? colorWarm.clone().lerp(colorHot, (tNorm - 0.5) * 2) : colorCool.clone().lerp(colorWarm, tNorm * 2);

        positions[i * 3] = p.x;
        positions[i * 3 + 1] = p.y;
        positions[i * 3 + 2] = p.z;

        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }

      fluidGeom.attributes.position.needsUpdate = true;
      fluidGeom.attributes.color.needsUpdate = true;
    });

    return () => {
      destroy();
      wrapper.remove();
    };
  },
};
