import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { HERO_KEYART_URL, getThemeById } from '../game/data';
import { buildPuzzleChamber, type PuzzleController } from '../game/puzzles';
import type { GraphicsQuality, PuzzleId, SceneCallbacks, ThemeId } from '../game/types';

interface MindTrapViewportProps {
  puzzleId: PuzzleId;
  runKey: number;
  themeId: ThemeId;
  graphics: GraphicsQuality;
  isPaused: boolean;
  isMenuBackdrop?: boolean;
  resetCamTrigger: number;
  hintTrigger: { step: number; seq: number } | null;
  callbacks: SceneCallbacks;
  fallbackTitle: string;
  fallbackBody: string;
}

const isSoftwareGl = (() => {
  if (typeof document === 'undefined') return false;
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
})();

export function MindTrapViewport({
  puzzleId,
  runKey,
  themeId,
  graphics,
  isPaused,
  isMenuBackdrop = false,
  resetCamTrigger,
  hintTrigger,
  callbacks,
  fallbackTitle,
  fallbackBody,
}: MindTrapViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const callbacksRef = useRef<SceneCallbacks>(callbacks);
  const pausedRef = useRef(isPaused);
  const menuBackdropRef = useRef(isMenuBackdrop);
  const controllerRef = useRef<PuzzleController | null>(null);
  const camTransitionRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3; active: boolean }>({
    pos: new THREE.Vector3(),
    target: new THREE.Vector3(),
    active: false,
  });
  const [contextLost, setContextLost] = useState(false);

  callbacksRef.current = callbacks;
  pausedRef.current = isPaused;
  menuBackdropRef.current = isMenuBackdrop;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const theme = getThemeById(themeId);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl && graphics !== 'low',
        powerPreference: 'high-performance',
      });
    } catch {
      setContextLost(true);
      return;
    }

    const baseRatio = graphics === 'low' ? 1 : graphics === 'medium' ? Math.min(window.devicePixelRatio, 1.5) : Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(isSoftwareGl ? 1 : baseRatio);
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl && graphics !== 'low';
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const scene = new THREE.Scene();
    const bgColor = new THREE.Color(theme.bgHex);
    scene.background = bgColor;
    scene.fog = new THREE.FogExp2(bgColor.getHex(), 0.048);

    // Mandatory Studio Reflection Map via RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 80);

    // Balanced 3-point warm/cool lighting rig
    const hemi = new THREE.HemisphereLight(0x8aa8e8, 0x161224, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
    keyLight.position.set(5.5, 9.5, 6.5);
    keyLight.castShadow = !isSoftwareGl && graphics !== 'low';
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 28;
    const d = 7;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.025;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(new THREE.Color(theme.secondaryHex), 1.3);
    rimLight.position.set(-6, 5, -7);
    scene.add(rimLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minPolarAngle = 0.16;

    // Cancel scripted camera transition immediately when user interacts
    const onControlStart = () => {
      camTransitionRef.current.active = false;
    };
    controls.addEventListener('start', onControlStart);

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const proxyCallbacks: SceneCallbacks = {
      onHudUpdate: (h) => callbacksRef.current.onHudUpdate(h),
      onMove: (m) => callbacksRef.current.onMove(m),
      onSolved: (t, m, p) => callbacksRef.current.onSolved(t, m, p),
      onFailed: (r) => callbacksRef.current.onFailed(r),
      onHintText: (k) => callbacksRef.current.onHintText(k),
    };

    const controller = buildPuzzleChamber(puzzleId, theme, maxAnisotropy, proxyCallbacks);
    controllerRef.current = controller;
    scene.add(controller.root);

    camera.position.copy(controller.initialCamera);
    controls.target.copy(controller.cameraTarget);
    controls.minDistance = controller.minDistance;
    controls.maxDistance = controller.maxDistance;
    controls.maxPolarAngle = controller.maxPolarAngle;
    controls.update();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting with drag-vs-click separation so orbiting never accidentally triggers puzzle clicks
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let downTime = 0;
    let lastHoverTime = 0;

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (ev: PointerEvent) => {
      downX = ev.clientX;
      downY = ev.clientY;
      downTime = performance.now();
    };

    const onPointerUp = (ev: PointerEvent) => {
      if (pausedRef.current || menuBackdropRef.current) return;
      const dist = Math.hypot(ev.clientX - downX, ev.clientY - downY);
      const dtMs = performance.now() - downTime;
      if (dist > 10 || dtMs > 450) return; // User was orbiting/dragging

      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(controller.clickables, false);
      if (hits.length > 0) {
        controller.onPointerDown(hits[0].object);
      }
    };

    const onPointerMove = (ev: PointerEvent) => {
      if (pausedRef.current || menuBackdropRef.current) return;
      const now = performance.now();
      if (now - lastHoverTime < 48) return;
      lastHoverTime = now;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(controller.clickables, false);
      const hitObj = hits.length > 0 ? hits[0].object : null;
      controller.setHovered(hitObj);
      renderer.domElement.style.cursor = hitObj ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    // Pacing loop: rAF on GPU, afterDraw(tick) on software WebGL
    let disposed = false;
    let frameId = 0;
    const clock = new THREE.Clock();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || !gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    function tick() {
      if (disposed) return;
      const rawDt = clock.getDelta();
      const dt = Math.min(rawDt, 0.06);

      if (!pausedRef.current) {
        elapsed += dt;
        controller.update(dt, elapsed, camera);
      }

      if (menuBackdropRef.current) {
        const orbitAngle = elapsed * 0.16;
        camera.position.set(Math.cos(orbitAngle) * 6.4, 3.8, Math.sin(orbitAngle) * 6.4);
        controls.target.set(0, 1.15, 0);
      } else if (camTransitionRef.current.active) {
        const t = Math.min(1, dt * 6);
        camera.position.lerp(camTransitionRef.current.pos, t);
        controls.target.lerp(camTransitionRef.current.target, t);
        if (camera.position.distanceTo(camTransitionRef.current.pos) < 0.04) {
          camTransitionRef.current.active = false;
        }
      }

      controls.enabled = !menuBackdropRef.current && !pausedRef.current;
      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controller.dispose();
      envTex.dispose();
      controls.dispose();
      renderer.dispose();
      controllerRef.current = null;
    };
  }, [puzzleId, runKey, themeId, graphics]);

  // Smooth camera reset trigger
  useEffect(() => {
    if (resetCamTrigger === 0 || !controllerRef.current) return;
    camTransitionRef.current = {
      pos: controllerRef.current.initialCamera.clone(),
      target: controllerRef.current.cameraTarget.clone(),
      active: true,
    };
  }, [resetCamTrigger]);

  // Hint trigger
  useEffect(() => {
    if (!hintTrigger || !controllerRef.current) return;
    controllerRef.current.revealHint(hintTrigger.step);
  }, [hintTrigger]);

  if (contextLost) {
    return (
      <div className="relative h-full w-full flex items-center justify-center bg-[#080c17] overflow-hidden">
        <img
          src={HERO_KEYART_URL}
          alt="Mind Trap chamber"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="relative z-10 max-w-md mx-6 p-6 rounded-2xl mt-surface-elevated text-center">
          <h2 className="font-display text-xl font-semibold text-white mb-2">{fallbackTitle}</h2>
          <p className="text-sm text-slate-300 leading-relaxed">{fallbackBody}</p>
        </div>
      </div>
    );
  }

  return <div ref={containerRef} className="h-full w-full" aria-label="3D puzzle viewport" />;
}
