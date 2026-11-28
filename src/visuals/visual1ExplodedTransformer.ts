import * as THREE from 'three';
import { createThreeScene, HUD_THEME } from './threeUtils';
import type { VisualizerInstance } from './types';

export const visual1ExplodedTransformer: VisualizerInstance = {
  id: 'visual-1-exploded',
  title: '3D Interactive Exploded Transformer (Core & Assemblies)',
  category: '3d-anatomy',
  subtitle: 'Full 3D anatomical disassembly of a 1000 kVA distribution / power transformer',
  description:
    'Inspect every vital internal and external component of an oil-immersed transformer. Slide the exploded view controller to separate the external steel tank, radiators, and conservator, revealing the inner laminated core and precision-wound copper coils.',
  standards: ['IEC 60076-1', 'IEEE C57.12', 'IS 2026'],
  ampleService: 'Transformer Repair, Rewinding, Core Restacking & Preventative Maintenance',
  mount: (container: HTMLElement) => {
    // Layout: 3D Canvas + Control Overlay + Annotation Panel
    const wrapper = document.createElement('div');
    wrapper.className = 'visual-canvas-wrap';
    wrapper.style.position = 'relative';
    wrapper.style.width = '100%';
    wrapper.style.height = '620px';
    wrapper.style.borderRadius = '1.5rem';
    wrapper.style.overflow = 'hidden';
    wrapper.style.background = HUD_THEME.stageBg('rgba(255, 59, 29, 0.14)');
    wrapper.style.border = '1px solid var(--hairline)';

    const canvasHost = document.createElement('div');
    canvasHost.style.position = 'relative';
    canvasHost.style.zIndex = '1';
    canvasHost.style.width = '100%';
    canvasHost.style.height = '100%';
    wrapper.appendChild(canvasHost);
    container.appendChild(wrapper);

    // Three.js scene setup
    const { scene, camera, controls, addFrameCallback, destroy } = createThreeScene(canvasHost, [6.5, 4.5, 8.5]);
    controls.target.set(0, 0.8, 0);

    // Materials
    const steelDarkMat = new THREE.MeshStandardMaterial({
      color: 0x3b4454,
      metalness: 0.5,
      roughness: 0.4,
    });

    const tankMat = new THREE.MeshStandardMaterial({
      color: 0x4b5563,
      metalness: 0.45,
      roughness: 0.42,
    });

    const tankTransparentMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      metalness: 0.1,
      roughness: 0.15,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });

    const copperMat = new THREE.MeshStandardMaterial({
      color: 0xc87533,
      metalness: 0.85,
      roughness: 0.28,
    });

    const insulationPaperMat = new THREE.MeshStandardMaterial({
      color: 0xd4a359,
      roughness: 0.75,
      metalness: 0.05,
    });

    const coreSteelMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.88,
      roughness: 0.32,
    });

    const ceramicHvMat = new THREE.MeshStandardMaterial({
      color: 0x6e2616,
      roughness: 0.25,
      metalness: 0.15,
    });

    const ceramicLvMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.2,
      metalness: 0.1,
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xddb44a,
      metalness: 0.9,
      roughness: 0.25,
    });

    const oilTranslucentMat = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.24,
      roughness: 0.15,
      depthWrite: false,
    });

    // Root groups with assembled vs exploded targets
    interface Explodable {
      group: THREE.Object3D;
      assembledPos: THREE.Vector3;
      explodedPos: THREE.Vector3;
    }
    const explodables: Explodable[] = [];

    function registerExplodable(obj: THREE.Object3D, assembled: THREE.Vector3, exploded: THREE.Vector3) {
      scene.add(obj);
      obj.position.copy(assembled);
      explodables.push({ group: obj, assembledPos: assembled, explodedPos: exploded });
    }

    // 1. BASE FRAME & LOWER TANK SKID
    const baseGroup = new THREE.Group();
    const skidGeom = new THREE.BoxGeometry(4.2, 0.2, 2.6);
    const skidMesh = new THREE.Mesh(skidGeom, steelDarkMat);
    skidMesh.position.y = -1.5;
    baseGroup.add(skidMesh);

    // Rollers / Jacking pads
    for (const x of [-1.6, 1.6]) {
      for (const z of [-1.1, 1.1]) {
        const rollerGeom = new THREE.CylinderGeometry(0.18, 0.18, 0.35, 16);
        rollerGeom.rotateZ(Math.PI / 2);
        const roller = new THREE.Mesh(rollerGeom, steelDarkMat);
        roller.position.set(x, -1.7, z);
        baseGroup.add(roller);
      }
    }
    registerExplodable(baseGroup, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -1.2, 0));

    // 2. MAIN TANK SHELL (LOWER/MIDDLE TANK)
    const tankGroup = new THREE.Group();
    const tankBodyGeom = new THREE.BoxGeometry(3.6, 2.6, 2.0);
    const tankMesh = new THREE.Mesh(tankBodyGeom, tankMat);
    tankMesh.position.y = 0;
    tankMesh.castShadow = true;
    tankMesh.receiveShadow = true;
    tankGroup.add(tankMesh);

    // Tank stiffener ribs
    for (const y of [-0.6, 0.6]) {
      const ribGeom = new THREE.BoxGeometry(3.72, 0.08, 2.12);
      const rib = new THREE.Mesh(ribGeom, steelDarkMat);
      rib.position.y = y;
      tankGroup.add(rib);
    }

    // Oil drain valve
    const valveGeom = new THREE.CylinderGeometry(0.08, 0.08, 0.35, 12);
    valveGeom.rotateX(Math.PI / 2);
    const valve = new THREE.Mesh(valveGeom, brassMat);
    valve.position.set(1.4, -1.1, 1.1);
    tankGroup.add(valve);

    // Simulated Oil volume inside tank
    const oilGeom = new THREE.BoxGeometry(3.4, 2.3, 1.8);
    const oilMesh = new THREE.Mesh(oilGeom, oilTranslucentMat);
    oilMesh.position.y = -0.1;
    oilMesh.visible = false; // enabled in x-ray
    tankGroup.add(oilMesh);

    registerExplodable(tankGroup, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.6, 1.8));

    // 3. TANK TOP COVER / LID
    const lidGroup = new THREE.Group();
    const lidGeom = new THREE.BoxGeometry(3.8, 0.14, 2.2);
    const lidMesh = new THREE.Mesh(lidGeom, steelDarkMat);
    lidMesh.position.y = 1.37;
    lidGroup.add(lidMesh);

    // Lifting lugs on lid
    for (const x of [-1.5, 1.5]) {
      const lugGeom = new THREE.TorusGeometry(0.12, 0.035, 8, 16);
      lugGeom.rotateY(Math.PI / 2);
      const lug = new THREE.Mesh(lugGeom, steelDarkMat);
      lug.position.set(x, 1.5, 0);
      lidGroup.add(lug);
    }
    registerExplodable(lidGroup, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 2.2, 0));

    // 4. CENTRAL HEART: 3-LIMB LAMINATED CORE & COILS (Stays stable as focal point)
    const activeGroup = new THREE.Group();

    // Bottom Yoke
    const bottomYokeGeom = new THREE.BoxGeometry(3.1, 0.45, 0.65);
    const bottomYoke = new THREE.Mesh(bottomYokeGeom, coreSteelMat);
    bottomYoke.position.y = -0.95;
    activeGroup.add(bottomYoke);

    // Top Yoke
    const topYokeGeom = new THREE.BoxGeometry(3.1, 0.45, 0.65);
    const topYoke = new THREE.Mesh(topYokeGeom, coreSteelMat);
    topYoke.position.y = 0.95;
    activeGroup.add(topYoke);

    // Clamping channel beams
    for (const y of [-0.95, 0.95]) {
      for (const z of [-0.38, 0.38]) {
        const clampGeom = new THREE.BoxGeometry(3.2, 0.16, 0.08);
        const clamp = new THREE.Mesh(clampGeom, steelDarkMat);
        clamp.position.set(0, y, z);
        activeGroup.add(clamp);
      }
    }

    // 3 Limbs with Concentric Windings (Phase A, B, C)
    const limbXPositions = [-0.95, 0, 0.95];
    limbXPositions.forEach((xPos, idx) => {
      // Steel core limb column
      const limbGeom = new THREE.CylinderGeometry(0.24, 0.24, 1.45, 24);
      const limb = new THREE.Mesh(limbGeom, coreSteelMat);
      limb.position.set(xPos, 0, 0);
      activeGroup.add(limb);

      // Low Voltage (LV) Winding Inner cylinder
      const lvGeom = new THREE.CylinderGeometry(0.33, 0.33, 1.3, 24);
      const lvCoil = new THREE.Mesh(lvGeom, copperMat);
      lvCoil.position.set(xPos, 0, 0);
      activeGroup.add(lvCoil);

      // Insulation barrier paper cylinder
      const barrierGeom = new THREE.CylinderGeometry(0.37, 0.37, 1.32, 24, 1, true);
      const barrier = new THREE.Mesh(barrierGeom, insulationPaperMat);
      barrier.position.set(xPos, 0, 0);
      activeGroup.add(barrier);

      // High Voltage (HV) Winding Outer Discs (multi-disc stacked look)
      const hvGroup = new THREE.Group();
      const discCount = 7;
      for (let d = 0; d < discCount; d++) {
        const discY = -0.55 + (d * 1.1) / (discCount - 1);
        const discGeom = new THREE.CylinderGeometry(0.48, 0.48, 0.11, 24);
        const disc = new THREE.Mesh(discGeom, copperMat);
        disc.position.y = discY;
        hvGroup.add(disc);

        // Radial cooling duct spacer
        if (d < discCount - 1) {
          const ductGeom = new THREE.CylinderGeometry(0.42, 0.42, 0.04, 16);
          const duct = new THREE.Mesh(ductGeom, insulationPaperMat);
          duct.position.y = discY + 0.08;
          hvGroup.add(duct);
        }
      }
      hvGroup.position.set(xPos, 0, 0);
      activeGroup.add(hvGroup);

      // Copper jumper connection lead going upward
      const leadGeom = new THREE.CylinderGeometry(0.02, 0.02, 0.65, 8);
      const lead = new THREE.Mesh(leadGeom, brassMat);
      lead.position.set(xPos, 0.95, -0.2 + idx * 0.1);
      activeGroup.add(lead);
    });

    registerExplodable(activeGroup, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.1, -0.4));

    // 5. RADIATOR BANKS (Left and Right cooling panels)
    function createRadiatorBank(isLeft: boolean): THREE.Group {
      const radGroup = new THREE.Group();
      const finCount = 9;
      const finSpacing = 0.24;
      const headerLength = (finCount - 1) * finSpacing;

      // Top & Bottom oil header pipes
      for (const y of [-0.7, 0.7]) {
        const pipeGeom = new THREE.CylinderGeometry(0.08, 0.08, headerLength + 0.2, 16);
        pipeGeom.rotateZ(Math.PI / 2);
        const pipe = new THREE.Mesh(pipeGeom, steelDarkMat);
        pipe.position.y = y;
        radGroup.add(pipe);

        // Flange connecting to main tank
        const flangeGeom = new THREE.CylinderGeometry(0.07, 0.07, 0.35, 12);
        flangeGeom.rotateZ(isLeft ? Math.PI / 2 : -Math.PI / 2);
        const flange = new THREE.Mesh(flangeGeom, steelDarkMat);
        flange.position.set(isLeft ? 0.35 : -0.35, y, 0);
        radGroup.add(flange);
      }

      // Vertical corrugated cooling fins
      for (let i = 0; i < finCount; i++) {
        const z = -headerLength / 2 + i * finSpacing;
        const finGeom = new THREE.BoxGeometry(0.03, 1.4, 0.18);
        const fin = new THREE.Mesh(finGeom, steelDarkMat);
        fin.position.set(0, 0, z);
        radGroup.add(fin);
      }

      return radGroup;
    }

    const leftRadiator = createRadiatorBank(true);
    registerExplodable(leftRadiator, new THREE.Vector3(-2.1, 0, 0), new THREE.Vector3(-3.8, 0, 0));

    const rightRadiator = createRadiatorBank(false);
    registerExplodable(rightRadiator, new THREE.Vector3(2.1, 0, 0), new THREE.Vector3(3.8, 0, 0));

    // 6. HIGH-VOLTAGE (HV) PORCELAIN BUSHINGS (3 Phased, ribbed skirts)
    const hvBushingsGroup = new THREE.Group();
    const hvBushingPositions = [-0.85, 0, 0.85];
    hvBushingPositions.forEach((x) => {
      const bGroup = new THREE.Group();
      bGroup.position.set(x, 1.45, -0.4);

      // Turret base
      const turretGeom = new THREE.CylinderGeometry(0.14, 0.16, 0.2, 16);
      const turret = new THREE.Mesh(turretGeom, steelDarkMat);
      bGroup.add(turret);

      // Core ceramic insulator rod
      const rodGeom = new THREE.CylinderGeometry(0.08, 0.09, 0.85, 16);
      rodGeom.translate(0, 0.5, 0);
      const rod = new THREE.Mesh(rodGeom, ceramicHvMat);
      bGroup.add(rod);

      // 5 Ribbed shed skirts (creepage extensions)
      for (let s = 0; s < 5; s++) {
        const skirtGeom = new THREE.CylinderGeometry(0.07, 0.21, 0.07, 18);
        const skirt = new THREE.Mesh(skirtGeom, ceramicHvMat);
        skirt.position.y = 0.26 + s * 0.13;
        bGroup.add(skirt);
      }

      // Top brass terminal stud
      const studGeom = new THREE.CylinderGeometry(0.03, 0.03, 0.22, 12);
      studGeom.translate(0, 0.98, 0);
      const stud = new THREE.Mesh(studGeom, brassMat);
      bGroup.add(stud);

      hvBushingsGroup.add(bGroup);
    });
    registerExplodable(hvBushingsGroup, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 3.2, -0.6));

    // 7. LOW-VOLTAGE (LV) BUSHINGS (4 Bushings: Phase 1, 2, 3 + Neutral)
    const lvBushingsGroup = new THREE.Group();
    const lvPositions = [-0.9, -0.3, 0.3, 0.9];
    lvPositions.forEach((x) => {
      const lv = new THREE.Group();
      lv.position.set(x, 1.45, 0.45);

      const baseGeom = new THREE.CylinderGeometry(0.1, 0.12, 0.12, 16);
      const baseMesh = new THREE.Mesh(baseGeom, steelDarkMat);
      lv.add(baseMesh);

      // Smaller porcelain insulator
      const insGeom = new THREE.CylinderGeometry(0.065, 0.085, 0.4, 16);
      insGeom.translate(0, 0.25, 0);
      const ins = new THREE.Mesh(insGeom, ceramicLvMat);
      lv.add(ins);

      // Copper terminal flag / threaded bolt
      const boltGeom = new THREE.BoxGeometry(0.06, 0.15, 0.03);
      boltGeom.translate(0, 0.52, 0);
      const bolt = new THREE.Mesh(boltGeom, brassMat);
      lv.add(bolt);

      lvBushingsGroup.add(lv);
    });
    registerExplodable(lvBushingsGroup, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 3.0, 0.8));

    // 8. CONSERVATOR TANK, BUCHHOLZ RELAY & SILICA GEL BREATHER
    const conservatorGroup = new THREE.Group();

    // Conservator drum
    const drumGeom = new THREE.CylinderGeometry(0.42, 0.42, 2.2, 24);
    drumGeom.rotateZ(Math.PI / 2);
    const drum = new THREE.Mesh(drumGeom, tankMat);
    drum.position.set(0, 2.7, -0.5);
    conservatorGroup.add(drum);

    // Conservator support legs
    for (const x of [-0.85, 0.85]) {
      const legGeom = new THREE.CylinderGeometry(0.04, 0.04, 1.3, 12);
      const leg = new THREE.Mesh(legGeom, steelDarkMat);
      leg.position.set(x, 2.05, -0.5);
      conservatorGroup.add(leg);
    }

    // Oil level gauge dial
    const dialGeom = new THREE.CylinderGeometry(0.16, 0.16, 0.04, 16);
    dialGeom.rotateX(Math.PI / 2);
    const dial = new THREE.Mesh(dialGeom, brassMat);
    dial.position.set(1.12, 2.7, -0.5);
    conservatorGroup.add(dial);

    // Connecting pipe with 4-degree slope from tank to conservator
    const pipeGeom = new THREE.CylinderGeometry(0.06, 0.06, 1.25, 16);
    pipeGeom.rotateZ(-0.4);
    pipeGeom.rotateX(0.15);
    const pipe = new THREE.Mesh(pipeGeom, steelDarkMat);
    pipe.position.set(-0.35, 2.05, -0.35);
    conservatorGroup.add(pipe);

    // Buchholz relay housing on the pipe
    const buchholzGeom = new THREE.BoxGeometry(0.24, 0.28, 0.22);
    const buchholzMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.2 });
    const buchholzBox = new THREE.Mesh(buchholzGeom, buchholzMat);
    buchholzBox.position.set(-0.35, 2.08, -0.35);
    conservatorGroup.add(buchholzBox);

    // Silica Gel Breather assembly
    const breatherPipeGeom = new THREE.CylinderGeometry(0.03, 0.03, 1.4, 12);
    const breatherPipe = new THREE.Mesh(breatherPipeGeom, steelDarkMat);
    breatherPipe.position.set(-1.12, 2.0, -0.5);
    conservatorGroup.add(breatherPipe);

    const breatherCylinderGeom = new THREE.CylinderGeometry(0.12, 0.12, 0.5, 16);
    const breatherGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x2563eb, // blue silica gel
      transparent: true,
      opacity: 0.6,
      roughness: 0.1,
    });
    const breather = new THREE.Mesh(breatherCylinderGeom, breatherGlassMat);
    breather.position.set(-1.12, 1.35, -0.5);
    conservatorGroup.add(breather);

    registerExplodable(conservatorGroup, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 2.8, -1.8));

    // ANIMATION & EXPLOSION CONTROL
    let targetExplodedProgress = 0.0;
    let currentExplodedProgress = 0.0;
    let isXRay = false;
    let isAutoRotating = true;

    addFrameCallback((_delta, time) => {
      if (Math.abs(currentExplodedProgress - targetExplodedProgress) > 0.001) {
        currentExplodedProgress += (targetExplodedProgress - currentExplodedProgress) * 0.08;
        explodables.forEach((item) => {
          item.group.position.lerpVectors(item.assembledPos, item.explodedPos, currentExplodedProgress);
        });
      }

      if (isAutoRotating) {
        scene.rotation.y = time * 0.12;
      }
    });

    // Interactive UI Overlay over canvas
    const uiOverlay = document.createElement('div');
    uiOverlay.className = 'visual-controls-overlay';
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

    // Left Panel: Exploded Slider + Toggles
    const controlCard = document.createElement('div');
    controlCard.style.pointerEvents = 'auto';
    controlCard.style.background = HUD_THEME.cardBg;
    controlCard.style.backdropFilter = 'blur(16px)';
    controlCard.style.border = HUD_THEME.cardBorder;
    controlCard.style.color = HUD_THEME.text;
    controlCard.style.borderRadius = '1rem';
    controlCard.style.padding = '1rem 1.25rem';
    controlCard.style.display = 'flex';
    controlCard.style.flexDirection = 'column';
    controlCard.style.gap = '0.75rem';
    controlCard.style.boxShadow = '0 12px 30px rgba(0,0,0,0.5)';
    controlCard.style.maxWidth = '310px';

    const cardTitle = document.createElement('div');
    cardTitle.style.fontSize = '0.85rem';
    cardTitle.style.fontWeight = '600';
    cardTitle.style.letterSpacing = '0.05em';
    cardTitle.style.textTransform = 'uppercase';
    cardTitle.style.color = HUD_THEME.textMuted;
    cardTitle.textContent = 'Assembly Inspector';

    // Slider Row
    const sliderRow = document.createElement('div');
    sliderRow.style.display = 'flex';
    sliderRow.style.flexDirection = 'column';
    sliderRow.style.gap = '0.35rem';

    const sliderLabelRow = document.createElement('div');
    sliderLabelRow.style.display = 'flex';
    sliderLabelRow.style.justifyContent = 'space-between';
    sliderLabelRow.style.fontSize = '0.85rem';
    sliderLabelRow.style.color = HUD_THEME.text;

    const sliderTitle = document.createElement('span');
    sliderTitle.textContent = 'Exploded View';
    const sliderVal = document.createElement('span');
    sliderVal.style.color = HUD_THEME.accent;
    sliderVal.style.fontWeight = '600';
    sliderVal.textContent = '0%';
    sliderLabelRow.append(sliderTitle, sliderVal);

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '100';
    slider.value = '0';
    slider.style.accentColor = HUD_THEME.accent;
    slider.style.cursor = 'pointer';

    slider.addEventListener('input', () => {
      const val = parseInt(slider.value, 10);
      sliderVal.textContent = `${val}%`;
      targetExplodedProgress = val / 100;
    });

    sliderRow.append(sliderLabelRow, slider);

    // Button Row (X-Ray, Auto-Rotate)
    const btnRow = document.createElement('div');
    btnRow.style.display = 'flex';
    btnRow.style.gap = '0.5rem';

    const xrayBtn = document.createElement('button');
    xrayBtn.type = 'button';
    xrayBtn.className = 'pill-btn';
    xrayBtn.style.padding = '0.4rem 0.8rem';
    xrayBtn.style.fontSize = '0.78rem';
    xrayBtn.style.borderRadius = '2rem';
    xrayBtn.style.background = HUD_THEME.btnBg;
    xrayBtn.style.border = `1px solid ${HUD_THEME.btnBorder}`;
    xrayBtn.style.color = HUD_THEME.text;
    xrayBtn.style.cursor = 'pointer';
    xrayBtn.textContent = 'X-Ray Tank: OFF';

    xrayBtn.addEventListener('click', () => {
      isXRay = !isXRay;
      xrayBtn.textContent = isXRay ? 'X-Ray Tank: ON' : 'X-Ray Tank: OFF';
      xrayBtn.style.background = isXRay ? HUD_THEME.accentDim : HUD_THEME.btnBg;
      xrayBtn.style.borderColor = isXRay ? HUD_THEME.accent : HUD_THEME.btnBorder;
      tankMesh.material = isXRay ? tankTransparentMat : tankMat;
      oilMesh.visible = isXRay;
    });

    const rotateBtn = document.createElement('button');
    rotateBtn.type = 'button';
    rotateBtn.style.padding = '0.4rem 0.8rem';
    rotateBtn.style.fontSize = '0.78rem';
    rotateBtn.style.borderRadius = '2rem';
    rotateBtn.style.background = HUD_THEME.accentDim;
    rotateBtn.style.border = `1px solid ${HUD_THEME.accent}`;
    rotateBtn.style.color = HUD_THEME.text;
    rotateBtn.style.cursor = 'pointer';
    rotateBtn.textContent = 'Auto Rotate: ON';

    rotateBtn.addEventListener('click', () => {
      isAutoRotating = !isAutoRotating;
      rotateBtn.textContent = isAutoRotating ? 'Auto Rotate: ON' : 'Auto Rotate: OFF';
      rotateBtn.style.background = isAutoRotating ? HUD_THEME.accentDim : HUD_THEME.btnBg;
      rotateBtn.style.borderColor = isAutoRotating ? HUD_THEME.accent : HUD_THEME.btnBorder;
    });

    btnRow.append(xrayBtn, rotateBtn);
    controlCard.append(cardTitle, sliderRow, btnRow);

    // Right Panel: Component Highlights / Hotspots
    const infoCard = document.createElement('div');
    infoCard.style.pointerEvents = 'auto';
    infoCard.style.background = HUD_THEME.cardBg;
    infoCard.style.backdropFilter = 'blur(16px)';
    infoCard.style.border = HUD_THEME.cardBorder;
    infoCard.style.color = HUD_THEME.text;
    infoCard.style.borderRadius = '1rem';
    infoCard.style.padding = '1rem 1.25rem';
    infoCard.style.boxShadow = '0 12px 30px rgba(0,0,0,0.5)';
    infoCard.style.maxWidth = '320px';
    infoCard.style.display = 'flex';
    infoCard.style.flexDirection = 'column';
    infoCard.style.gap = '0.5rem';

    const infoTitle = document.createElement('h4');
    infoTitle.style.fontSize = '0.95rem';
    infoTitle.style.color = HUD_THEME.text;
    infoTitle.textContent = 'Select Sub-Assembly';

    const infoDesc = document.createElement('p');
    infoDesc.style.fontSize = '0.8rem';
    infoDesc.style.color = HUD_THEME.textMuted;
    infoDesc.style.lineHeight = '1.45';
    infoDesc.textContent =
      'Click a sub-assembly preset to focus the camera and view engineering and AMPLE service specifications.';

    const pillSelectContainer = document.createElement('div');
    pillSelectContainer.style.display = 'flex';
    pillSelectContainer.style.flexWrap = 'wrap';
    pillSelectContainer.style.gap = '0.4rem';

    const assemblies = [
      {
        name: 'Core & Coils',
        cam: [0, 1.2, 5.2],
        exploded: 0.8,
        desc: 'Cold-Rolled Grain-Oriented (CRGO) 3-limb stepped silicon steel core with concentric HV & LV disc copper coils. AMPLE performs precision coil rewinding, insulation drying, and core restacking.',
      },
      {
        name: 'HV Bushings',
        cam: [0, 4.2, 4.0],
        exploded: 0.4,
        desc: 'High-creepage porcelain ribbed bushings handling voltages up to 33 kV. AMPLE conducts Tan Delta / Power Factor testing, gasket renewal, and terminal torque verification.',
      },
      {
        name: 'Radiators',
        cam: [4.8, 1.5, 4.2],
        exploded: 0.6,
        desc: 'Fluted corrugated cooling fin panels facilitating natural oil convection (ONAN). AMPLE conducts ultrasonic leak detection, radiator flushing, and fin re-brazing.',
      },
      {
        name: 'Buchholz & Tank',
        cam: [-2.5, 3.2, 4.0],
        exploded: 0.3,
        desc: 'In-line safety relay detecting internal pyrolysis gas and oil surges, coupled with conservator tank and dehydrating breather. AMPLE tests relay trip circuits and refills silica gel.',
      },
    ];

    assemblies.forEach((asm) => {
      const pBtn = document.createElement('button');
      pBtn.type = 'button';
      pBtn.style.padding = '0.35rem 0.65rem';
      pBtn.style.fontSize = '0.74rem';
      pBtn.style.borderRadius = '1rem';
      pBtn.style.background = HUD_THEME.btnBg;
      pBtn.style.border = `1px solid ${HUD_THEME.btnBorder}`;
      pBtn.style.color = HUD_THEME.text;
      pBtn.style.cursor = 'pointer';
      pBtn.textContent = asm.name;

      pBtn.addEventListener('click', () => {
        isAutoRotating = false;
        rotateBtn.textContent = 'Auto Rotate: OFF';
        rotateBtn.style.background = HUD_THEME.btnBg;
        rotateBtn.style.borderColor = HUD_THEME.btnBorder;

        targetExplodedProgress = asm.exploded;
        slider.value = String(Math.round(asm.exploded * 100));
        sliderVal.textContent = `${slider.value}%`;

        camera.position.set(asm.cam[0], asm.cam[1], asm.cam[2]);
        controls.target.set(0, 0.8, 0);

        infoTitle.textContent = asm.name;
        infoDesc.textContent = asm.desc;
      });

      pillSelectContainer.appendChild(pBtn);
    });

    infoCard.append(infoTitle, infoDesc, pillSelectContainer);
    uiOverlay.append(controlCard, infoCard);
    wrapper.appendChild(uiOverlay);

    return () => {
      destroy();
      wrapper.remove();
    };
  },
};
