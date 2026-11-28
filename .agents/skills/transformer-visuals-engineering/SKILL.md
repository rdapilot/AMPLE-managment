---
name: transformer-visuals-engineering
description: Engineering and Three.js visualization patterns for power and distribution transformers, covering electromagnetic induction, internal core/coil assemblies, thermal oil convection, IEC 60156 BDV spark testing, Buchholz relays, and diagnostic electrical curves.
---

# Transformer Visuals & 3D Engineering Guide

## 1. Physical Anatomy & Materials of Power Transformers
- **Magnetic Core**:
  - Material: Grain-Oriented Electrical Steel (CRGO) laminations (typically 0.23 mm - 0.35 mm thick) with Carlite insulation coating.
  - Three-limb core for 3-phase systems or two-limb core for single-phase systems.
  - Stepped cylindrical cross-section limbs with yoke clamps and tie rods.
  - 3D Rendering: Metallic brushed steel shader with horizontal lamination striations, roughness 0.35, metalness 0.85, color `#4a5568` with subtle anisotropic highlights.

- **Windings (Coils)**:
  - Low-Voltage (LV) Winding: Inner cylinder placed directly over the core limb insulation tube. Lower turns, thicker cross-section copper/aluminum foil or transposed conductor.
  - High-Voltage (HV) Winding: Outer concentric cylinder separated by oil ducts and pressboard barriers. Multi-layer disc winding or continuous disc winding.
  - 3D Rendering: High-conductivity electrolytically refined copper (PBR `#b87333` / `#c87533`, metalness 0.9, roughness 0.25) with kraft paper / nomex insulation wrap and radial cooling oil spacer sticks.

- **Main Tank & Cooling**:
  - Steel tank body with stiffening ribs, lifting lugs, jacking pads, and lower drain valve.
  - Radiator banks (ONAN/ONAF): Fluted cooling panels mounted on side headers with shutoff butterfly valves.
  - Conservator Tank: Cylindrical expansion tank mounted above main tank level with magnetic oil gauge (MOG).
  - Buchholz Relay: Mounted on the pipe inclined at 2°–5° toward conservator, housing upper gas alarm float and lower surge trip paddle.
  - Silica Gel Dehydrating Breather: Air intake for conservator oil expansion containing cobalt-free indicating silica beads (Blue dry -> Pink saturated).
  - High Voltage Bushings: Porcelain or OIP/RIP condenser bushings with shed skirts to maximize creepage distance.
  - Low Voltage Bushings: Sturdy brass/copper stud terminals with porcelain insulators.

## 2. Engineering Simulation Patterns

### A. Electromagnetic Flux & AC Induction
- Primary EMF: $E_1 = 4.44 \cdot f \cdot N_1 \cdot \Phi_{max}$
- Turns Ratio: $\frac{V_1}{V_2} = \frac{N_1}{N_2} = \frac{I_2}{I_1}$
- Flux density: $B = \frac{\Phi}{A_{core}}$, saturation knee at ~1.7 - 1.8 Tesla.
- Visual Animation: Three.js InstancedMesh particle flow along closed loop spline curves traversing the limbs and yokes, pulsing at line frequency ($50\text{ Hz}$).

### B. Natural Convective Oil Circulation (Thermodynamics)
- Heat generation: Core loss $P_0$ (no-load) + Winding $I^2 R$ loss $P_k$ (load loss).
- Buoyancy-driven convection: Warm oil rises along winding ducts ($T \approx 65^\circ\text{C}-85^\circ\text{C}$), enters top radiator header, dissipates heat to ambient air via radiator fins, cools ($T \approx 40^\circ\text{C}-50^\circ\text{C}$), and returns through bottom header.
- Particle gradient: Hue interpolated from warm orange/red (`#ff3b30`) at top down to cool cyan/blue (`#007aff`) at radiator bottom.

### C. IEC 60156 Dielectric Breakdown Voltage (BDV) Spark Testing
- Standard test cell: 2.5 mm gap between spherical or mushroom-shaped brass electrodes.
- Ramp rate: $2.0 \text{ kV/s} \pm 0.2 \text{ kV/s}$ AC $50\text{ Hz}$.
- Degradation indicators: Moisture ($\text{H}_2\text{O} > 25\text{ ppm}$), particulate count, dissolved gas decrease BDV to $<30\text{ kV}$. Purified oil reaches $>65\text{ kV}$.
- Visual effect: High-voltage glow halo -> dynamic multi-segment dielectric breakdown spark arc with branching lightning noise and rapid potential collapse.

### D. Buchholz Protective Relay
- Minor internal fault (pyrolysis gas from loose connection or local overheating): Gas rises and collects in upper dome, displacing oil level down until upper float drops, closing alarm contact.
- Major fault (internal flashover or phase-to-phase short): Gas bubble explosion causes high-velocity oil surge ($>1.0\text{ m/s}$), pushing lower flap paddle forward to close trip contact immediately isolating the transformer.

### E. Diagnostic Electrical Testing
- Insulation Resistance (IR) & Polarization Index ($PI$):
  $$PI = \frac{R_{10\text{ min}}}{R_{1\text{ min}}}, \quad DAR = \frac{R_{60\text{ s}}}{R_{15\text{ s}}}$$
  $PI < 1.0$: Dangerous / severe moisture or leakage.
  $PI > 2.0$: Good / dry insulation system.
- Turns Ratio (TTR) verification within $\pm 0.5\%$ of nameplate rating across all tap steps.
- Vector Group phase shift verification (e.g. Dyn11: Delta HV, Wye LV with neutral, LV lags HV by $30^\circ$, clock position 11).

## 3. Three.js Best Practices & Architecture
- **Rendering Quality**: WebGLRenderer with `antialias: true`, `powerPreference: 'high-performance'`, `outputColorSpace = THREE.SRGBColorSpace`, `toneMapping = THREE.ACESFilmicToneMapping`.
- **Lighting Rig**: Key directional light with soft shadows, subtle fill light, rim light for highlighting copper coils and porcelain bushings, and ambient light matching site OLED dark theme (`#0a0a0f`).
- **Memory Management**: Always store geometry, material, and texture references and call `.dispose()` on canvas unmount or tab switch. Stop animation loops with `cancelAnimationFrame`.
- **Responsive Controls**: OrbitControls with damping (`enableDamping: true`, `dampingFactor: 0.05`), distance clamping (`minDistance`, `maxDistance`), and touch support.
- **Exploded View Coordinate Linear Interpolation**:
  ```typescript
  // Component target offsets based on exploded progress t (0.0 -> 1.0)
  mesh.position.lerpVectors(assembledPos, explodedPos, t);
  ```
