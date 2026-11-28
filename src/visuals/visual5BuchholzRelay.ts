import * as THREE from 'three';
import { createThreeScene, HUD_THEME } from './threeUtils';
import type { VisualizerInstance } from './types';

export const visual5BuchholzRelay: VisualizerInstance = {
  id: 'visual-5-buchholz',
  title: '3D Buchholz Relay Protective Action Simulator',
  category: 'protection',
  subtitle: 'Cutaway view of gas-accumulation alarm and high-velocity oil surge circuit breaker trip',
  description:
    'Inspect the internal floats, mercury switches, and oil flap inside a Buchholz protective relay mounted on a 4° inclined pipe. Inject minor pyrolysis gas to observe the upper alarm float sink, or trigger an explosive internal short-circuit to see the lower surge flap trip the high-voltage breaker.',
  standards: ['BS EN 50216-2', 'IEC 60076', 'DIN 42566'],
  ampleService: 'Functional Testing of Transformer Accessories, Buchholz Calibration & DGA Gas Sampling',
  mount: (container: HTMLElement) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'visual-canvas-wrap';
    wrapper.style.position = 'relative';
    wrapper.style.width = '100%';
    wrapper.style.height = '620px';
    wrapper.style.borderRadius = '1.5rem';
    wrapper.style.overflow = 'hidden';
    wrapper.style.background = HUD_THEME.stageBg('rgba(239, 68, 68, 0.13)');
    wrapper.style.border = '1px solid var(--hairline)';

    const canvasHost = document.createElement('div');
    canvasHost.style.position = 'relative';
    canvasHost.style.zIndex = '1';
    canvasHost.style.width = '100%';
    canvasHost.style.height = '100%';
    wrapper.appendChild(canvasHost);
    container.appendChild(wrapper);

    const { scene, controls, addFrameCallback, destroy } = createThreeScene(canvasHost, [0, 2.8, 6.2]);
    controls.target.set(0, 0.6, 0);

    // Materials
    const pipeMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.8,
      roughness: 0.35,
    });

    const castIronMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.7,
      roughness: 0.45,
    });

    const glassBodyMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.22,
      roughness: 0.1,
      depthWrite: false,
    });

    const oilMat = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.32,
      roughness: 0.15,
      depthWrite: false,
    });

    const floatMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.85,
      roughness: 0.25,
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xddb44a,
      metalness: 0.9,
      roughness: 0.25,
    });

    // Root relay tilted 4 degrees upward toward conservator (left to right)
    const relayAssembly = new THREE.Group();
    relayAssembly.rotation.z = -0.07; // ~4 degree tilt
    scene.add(relayAssembly);

    // 1. INLET & OUTLET CONNECTING PIPES
    const inPipeGeom = new THREE.CylinderGeometry(0.35, 0.35, 2.2, 24);
    inPipeGeom.rotateZ(Math.PI / 2);
    const inPipe = new THREE.Mesh(inPipeGeom, pipeMat);
    inPipe.position.set(-2.2, 0, 0);
    relayAssembly.add(inPipe);

    const outPipeGeom = new THREE.CylinderGeometry(0.35, 0.35, 2.2, 24);
    outPipeGeom.rotateZ(Math.PI / 2);
    const outPipe = new THREE.Mesh(outPipeGeom, pipeMat);
    outPipe.position.set(2.2, 0, 0);
    relayAssembly.add(outPipe);

    // Flange Collars
    for (const x of [-1.2, 1.2]) {
      const flangeGeom = new THREE.CylinderGeometry(0.55, 0.55, 0.1, 24);
      flangeGeom.rotateZ(Math.PI / 2);
      const flange = new THREE.Mesh(flangeGeom, castIronMat);
      flange.position.x = x;
      relayAssembly.add(flange);
    }

    // 2. CENTRAL CAST HOUSING (Transparent Cutaway)
    const bodyGeom = new THREE.BoxGeometry(2.2, 2.4, 1.6);
    const body = new THREE.Mesh(bodyGeom, glassBodyMat);
    body.position.y = 0.5;
    relayAssembly.add(body);

    // Top Dome & Gas Release Petcock
    const domeGeom = new THREE.CylinderGeometry(0.8, 0.9, 0.6, 24);
    const dome = new THREE.Mesh(domeGeom, castIronMat);
    dome.position.y = 1.9;
    relayAssembly.add(dome);

    const petcockGeom = new THREE.CylinderGeometry(0.06, 0.06, 0.3, 12);
    const petcock = new THREE.Mesh(petcockGeom, brassMat);
    petcock.position.set(0, 2.3, 0);
    relayAssembly.add(petcock);

    // Dynamic Oil Body inside housing
    const oilVolGeom = new THREE.BoxGeometry(2.1, 2.2, 1.5);
    const oilVol = new THREE.Mesh(oilVolGeom, oilMat);
    oilVol.position.y = 0.45;
    relayAssembly.add(oilVol);

    // 3. UPPER FLOAT ASSEMBLY (Gas Accumulation -> Alarm)
    const upperFloatPivot = new THREE.Group();
    upperFloatPivot.position.set(-0.55, 1.25, 0);

    const upperArmGeom = new THREE.CylinderGeometry(0.025, 0.025, 0.65, 8);
    upperArmGeom.rotateZ(Math.PI / 2);
    const upperArm = new THREE.Mesh(upperArmGeom, brassMat);
    upperArm.position.x = 0.32;
    upperFloatPivot.add(upperArm);

    // Hollow Float Drum
    const upperFloatGeom = new THREE.CylinderGeometry(0.22, 0.22, 0.5, 24);
    upperFloatGeom.rotateX(Math.PI / 2);
    const upperFloat = new THREE.Mesh(upperFloatGeom, floatMat);
    upperFloat.position.set(0.65, 0, 0);
    upperFloatPivot.add(upperFloat);

    // Mercury switch bulb on arm
    const mercuryGeom = new THREE.CapsuleGeometry(0.04, 0.12, 8, 12);
    mercuryGeom.rotateZ(Math.PI / 2);
    const mercuryUpperMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9 });
    const mercuryUpper = new THREE.Mesh(mercuryGeom, mercuryUpperMat);
    mercuryUpper.position.set(0.2, 0.08, 0);
    upperFloatPivot.add(mercuryUpper);

    relayAssembly.add(upperFloatPivot);

    // 4. LOWER SURGE BAFFLE / FLAP ASSEMBLY (Oil Surge Wave -> Trip)
    const lowerBafflePivot = new THREE.Group();
    lowerBafflePivot.position.set(-0.35, -0.15, 0);

    // Hinged Baffle Flap Plate positioned directly across oil bore
    const flapPlateGeom = new THREE.BoxGeometry(0.05, 0.75, 0.65);
    const flapPlate = new THREE.Mesh(flapPlateGeom, brassMat);
    flapPlate.position.set(0, 0, 0);
    lowerBafflePivot.add(flapPlate);

    // Mercury trip switch on flap hinge
    const mercuryLower = new THREE.Mesh(mercuryGeom, mercuryUpperMat);
    mercuryLower.position.set(0, 0.38, 0);
    lowerBafflePivot.add(mercuryLower);

    relayAssembly.add(lowerBafflePivot);

    // 5. GAS BUBBLE PARTICLE SYSTEM
    const bubbleCount = 60;
    const bubbleGeom = new THREE.BufferGeometry();
    const bubblePos = new Float32Array(bubbleCount * 3);
    const bubbleVels: THREE.Vector3[] = [];

    for (let i = 0; i < bubbleCount; i++) {
      bubblePos[i * 3] = (Math.random() - 0.5) * 1.5;
      bubblePos[i * 3 + 1] = -0.5 - Math.random() * 0.5;
      bubblePos[i * 3 + 2] = (Math.random() - 0.5) * 1.0;
      bubbleVels.push(new THREE.Vector3(0, 0.4 + Math.random() * 0.4, 0));
    }
    bubbleGeom.setAttribute('position', new THREE.BufferAttribute(bubblePos, 3));

    const bubblePoints = new THREE.Points(
      bubbleGeom,
      new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.1,
        transparent: true,
        opacity: 0.0,
      })
    );
    relayAssembly.add(bubblePoints);

    // STATE & LOGIC
    let isGasFaultActive = false;
    let isSurgeFaultActive = false;
    let accumulatedGas = 0.0; // 0 to 1
    let surgeImpulse = 0.0; // 0 to 1

    function triggerGasAlarm() {
      isGasFaultActive = true;
      isSurgeFaultActive = false;
      updateUI();
    }

    function triggerSurgeTrip() {
      isSurgeFaultActive = true;
      surgeImpulse = 1.0;
      updateUI();
    }

    function resetRelay() {
      isGasFaultActive = false;
      isSurgeFaultActive = false;
      accumulatedGas = 0.0;
      surgeImpulse = 0.0;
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

    // Left Panel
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
    pTitle.textContent = 'Fault Injection Console';

    const alarmBtn = document.createElement('button');
    alarmBtn.type = 'button';
    alarmBtn.style.padding = '0.6rem 1rem';
    alarmBtn.style.fontSize = '0.8rem';
    alarmBtn.style.fontWeight = '600';
    alarmBtn.style.borderRadius = '2rem';
    alarmBtn.style.background = 'rgba(245, 158, 11, 0.15)';
    alarmBtn.style.border = '1px solid #f59e0b';
    alarmBtn.style.color = '#fbbf24';
    alarmBtn.style.cursor = 'pointer';
    alarmBtn.textContent = 'Simulate Minor Overheating (Gas Alarm)';

    alarmBtn.addEventListener('click', triggerGasAlarm);

    const tripBtn = document.createElement('button');
    tripBtn.type = 'button';
    tripBtn.style.padding = '0.6rem 1rem';
    tripBtn.style.fontSize = '0.8rem';
    tripBtn.style.fontWeight = '600';
    tripBtn.style.borderRadius = '2rem';
    tripBtn.style.background = 'rgba(239, 68, 68, 0.15)';
    tripBtn.style.border = '1px solid #ef4444';
    tripBtn.style.color = '#f87171';
    tripBtn.style.cursor = 'pointer';
    tripBtn.textContent = 'Simulate Short-Circuit (Oil Surge Trip)';

    tripBtn.addEventListener('click', triggerSurgeTrip);

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.style.padding = '0.45rem 0.8rem';
    resetBtn.style.fontSize = '0.75rem';
    resetBtn.style.borderRadius = '1rem';
    resetBtn.style.background = HUD_THEME.btnBg;
    resetBtn.style.border = `1px solid ${HUD_THEME.btnBorder}`;
    resetBtn.style.color = HUD_THEME.textMuted;
    resetBtn.style.cursor = 'pointer';
    resetBtn.textContent = 'Reset Relay to Healthy State';

    resetBtn.addEventListener('click', resetRelay);

    leftPanel.append(pTitle, alarmBtn, tripBtn, resetBtn);

    // Right Panel: Contact Circuit Status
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
    tTitle.textContent = 'Protection Circuits Status';

    const alarmStatus = document.createElement('div');
    alarmStatus.id = 'bAlarmStatus';
    alarmStatus.style.padding = '0.55rem 0.75rem';
    alarmStatus.style.borderRadius = '0.6rem';
    alarmStatus.style.fontSize = '0.78rem';
    alarmStatus.style.fontWeight = '600';
    alarmStatus.style.background = 'rgba(34, 197, 94, 0.14)';
    alarmStatus.style.border = '1px solid rgba(34, 197, 94, 0.35)';
    alarmStatus.style.color = '#4ade80';
    alarmStatus.textContent = 'Upper Float Contact: OPEN (Normal oil level)';

    const tripStatus = document.createElement('div');
    tripStatus.id = 'bTripStatus';
    tripStatus.style.padding = '0.55rem 0.75rem';
    tripStatus.style.borderRadius = '0.6rem';
    tripStatus.style.fontSize = '0.78rem';
    tripStatus.style.fontWeight = '600';
    tripStatus.style.background = 'rgba(34, 197, 94, 0.14)';
    tripStatus.style.border = '1px solid rgba(34, 197, 94, 0.35)';
    tripStatus.style.color = '#4ade80';
    tripStatus.textContent = 'Lower Surge Flap: OPEN (Normal laminar flow)';

    const ampleCard = document.createElement('div');
    ampleCard.style.padding = '0.55rem 0.75rem';
    ampleCard.style.borderRadius = '0.6rem';
    ampleCard.style.background = 'rgba(255, 59, 29, 0.12)';
    ampleCard.style.border = '1px solid rgba(255, 59, 29, 0.32)';
    ampleCard.style.fontSize = '0.72rem';
    ampleCard.style.color = '#e2e8f0';
    ampleCard.style.lineHeight = '1.4';
    ampleCard.innerHTML =
      '<strong>AMPLE Diagnostic Service:</strong> When Buchholz alarm trips, AMPLE extracts gas from top petcock for gas chromatography (DGA) to pinpoint acetylene (C₂H₂) arcing vs ethylene (C₂H₄) thermal hotspots.';

    rightPanel.append(tTitle, alarmStatus, tripStatus, ampleCard);
    uiOverlay.append(leftPanel, rightPanel);
    wrapper.appendChild(uiOverlay);

    function updateUI() {
      const aStat = document.getElementById('bAlarmStatus');
      const tStat = document.getElementById('bTripStatus');

      if (aStat) {
        if (accumulatedGas > 0.45) {
          aStat.style.background = 'rgba(245, 158, 11, 0.18)';
          aStat.style.borderColor = 'rgba(245, 158, 11, 0.5)';
          aStat.style.color = '#fbbf24';
          aStat.textContent = 'ALARM CONTACT CLOSED: Gas volume > 200 cm³ detected!';
        } else {
          aStat.style.background = 'rgba(34, 197, 94, 0.12)';
          aStat.style.borderColor = 'rgba(34, 197, 94, 0.3)';
          aStat.style.color = '#4ade80';
          aStat.textContent = 'Upper Float Contact: OPEN (Normal oil level)';
        }
      }

      if (tStat) {
        if (surgeImpulse > 0.35) {
          tStat.style.background = 'rgba(239, 68, 68, 0.2)';
          tStat.style.borderColor = 'rgba(239, 68, 68, 0.6)';
          tStat.style.color = '#f87171';
          tStat.textContent = 'TRIP CONTACT CLOSED: Oil surge > 1.2 m/s! Breaker isolated.';
        } else {
          tStat.style.background = 'rgba(34, 197, 94, 0.12)';
          tStat.style.borderColor = 'rgba(34, 197, 94, 0.3)';
          tStat.style.color = '#4ade80';
          tStat.textContent = 'Lower Surge Flap: OPEN (Normal laminar flow)';
        }
      }
    }

    // Animation Loop
    addFrameCallback((delta) => {
      // Minor Gas Fault: accumulate gas in dome and sink upper float
      if (isGasFaultActive && accumulatedGas < 1.0) {
        accumulatedGas = Math.min(1.0, accumulatedGas + delta * 0.45);
        (bubblePoints.material as THREE.PointsMaterial).opacity = 0.85;
        updateUI();
      }

      // Upper float tilts downward as oil level lowers
      const targetUpperAngle = -accumulatedGas * 0.55;
      upperFloatPivot.rotation.z += (targetUpperAngle - upperFloatPivot.rotation.z) * 0.1;

      // Oil level scale shrinks downward with gas displacement
      oilVol.scale.y = 1.0 - accumulatedGas * 0.35;
      oilVol.position.y = 0.45 - accumulatedGas * 0.38;

      // Surge Trip: lower baffle flaps forward and slowly recovers
      if (isSurgeFaultActive) {
        const targetLowerAngle = surgeImpulse * 0.85;
        lowerBafflePivot.rotation.z += (targetLowerAngle - lowerBafflePivot.rotation.z) * 0.25;
        surgeImpulse = Math.max(0, surgeImpulse - delta * 0.3);
        if (surgeImpulse === 0) {
          isSurgeFaultActive = false;
          updateUI();
        }
      } else {
        lowerBafflePivot.rotation.z += (0 - lowerBafflePivot.rotation.z) * 0.1;
      }

      // Animate bubbles floating upward
      if (isGasFaultActive) {
        const bPositions = bubbleGeom.attributes.position.array as Float32Array;
        for (let i = 0; i < bubbleCount; i++) {
          bPositions[i * 3 + 1] += bubbleVels[i].y * delta;
          if (bPositions[i * 3 + 1] > 1.6) {
            bPositions[i * 3 + 1] = -0.5;
          }
        }
        bubbleGeom.attributes.position.needsUpdate = true;
      }
    });

    return () => {
      destroy();
      wrapper.remove();
    };
  },
};
