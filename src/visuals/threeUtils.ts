import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface SceneContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  container: HTMLElement;
  addFrameCallback: (fn: (delta: number, time: number) => void) => void;
  removeFrameCallback: (fn: (delta: number, time: number) => void) => void;
  destroy: () => void;
}

/** Shared dark-studio HUD styles so 3D viewport overlays remain high-contrast in both light and dark themes. */
export const HUD_THEME = {
  stageBg: (glowRgba: string) =>
    `radial-gradient(circle at 50% 45%, ${glowRgba} 0%, #141824 45%, #07090e 100%)`,
  cardBg: 'rgba(11, 14, 22, 0.84)',
  cardBorder: '1px solid rgba(255, 255, 255, 0.14)',
  text: '#f8fafc',
  textMuted: '#94a3b8',
  btnBg: 'rgba(255, 255, 255, 0.08)',
  btnBorder: 'rgba(255, 255, 255, 0.16)',
  accentDim: 'rgba(255, 36, 0, 0.18)',
  accent: '#ff3b1d',
} as const;

export function createThreeScene(
  container: HTMLElement,
  cameraPos: [number, number, number] = [0, 4, 9]
): SceneContext {
  const scene = new THREE.Scene();
  scene.background = null;

  const initW = container.clientWidth || 800;
  const initH = container.clientHeight || 560;
  const camera = new THREE.PerspectiveCamera(45, initW / initH, 0.1, 100);
  camera.position.set(...cameraPos);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(initW, initH, false);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // Procedural studio environment map so PBR metals (copper, brass, silicon steel) reflect rich highlights
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envRenderTarget.texture;
  scene.environmentIntensity = 0.65;
  roomEnv.dispose();
  pmremGenerator.dispose();

  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.minDistance = 2;
  controls.maxDistance = 25;
  controls.maxPolarAngle = Math.PI * 0.95;

  // Studio Lighting Rig
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
  scene.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.65);
  scene.add(hemiLight);

  const dirLightKey = new THREE.DirectionalLight(0xffffff, 1.6);
  dirLightKey.position.set(6, 12, 8);
  dirLightKey.castShadow = true;
  dirLightKey.shadow.mapSize.width = 1024;
  dirLightKey.shadow.mapSize.height = 1024;
  dirLightKey.shadow.bias = -0.0005;
  scene.add(dirLightKey);

  const dirLightFill = new THREE.DirectionalLight(0x93c5fd, 0.75);
  dirLightFill.position.set(-8, 6, -6);
  scene.add(dirLightFill);

  const rimLight = new THREE.DirectionalLight(0xff4a2e, 0.85);
  rimLight.position.set(0, -6, -8);
  scene.add(rimLight);

  // Animation Loop & Visibility Control
  const callbacks = new Set<(delta: number, time: number) => void>();
  let isVisible = true;
  let animId: number | null = null;
  const clock = new THREE.Clock();

  function renderFrame() {
    controls.update();
    renderer.render(scene, camera);
  }

  function animate() {
    animId = requestAnimationFrame(animate);
    if (!isVisible) return;

    const delta = Math.min(clock.getDelta(), 0.1);
    const time = clock.getElapsedTime();

    controls.update();
    callbacks.forEach((cb) => cb(delta, time));
    renderer.render(scene, camera);
  }
  animate();

  // Resize Observer (also triggers an immediate render on first non-zero layout)
  const resizeObserver = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const width = entry.contentRect.width;
      const height = entry.contentRect.height;
      if (width > 0 && height > 0) {
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
        renderFrame();
      }
    }
  });
  resizeObserver.observe(container);

  // Intersection Observer to pause rendering when off-screen
  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          renderFrame();
        }
      });
    },
    { threshold: 0.01 }
  );
  intersectionObserver.observe(container);

  function destroy() {
    if (animId !== null) {
      cancelAnimationFrame(animId);
    }
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    controls.dispose();

    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line) {
        if (obj.geometry) {
          obj.geometry.dispose();
        }
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else if (obj.material) {
          obj.material.dispose();
        }
      }
    });

    scene.environment = null;
    envRenderTarget.dispose();
    renderer.dispose();
    if (renderer.domElement && renderer.domElement.parentNode) {
      renderer.domElement.parentNode.removeChild(renderer.domElement);
    }
  }

  return {
    scene,
    camera,
    renderer,
    controls,
    container,
    addFrameCallback: (fn) => callbacks.add(fn),
    removeFrameCallback: (fn) => callbacks.delete(fn),
    destroy,
  };
}
