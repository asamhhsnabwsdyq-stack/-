import * as THREE from 'three';
import { soundEngine } from './audio';
import { getTodayDateKey, hashDateSeed, seededRand } from './data';
import {
  createBrushedMetalTexture,
  createContactShadowTexture,
  createDecoyButtonTexture,
  createFloorTexture,
  createGlyphSymbolTexture,
  createLabelBadgeTexture,
  createUvSigilTexture,
} from './textures';
import type { PuzzleId, SceneCallbacks, ThemeDef } from './types';

export interface PuzzleController {
  root: THREE.Group;
  clickables: THREE.Object3D[];
  initialCamera: THREE.Vector3;
  cameraTarget: THREE.Vector3;
  minDistance: number;
  maxDistance: number;
  maxPolarAngle: number;
  update: (dt: number, elapsed: number, camera: THREE.PerspectiveCamera) => void;
  onPointerDown: (obj: THREE.Object3D) => void;
  setHovered: (obj: THREE.Object3D | null) => void;
  revealHint: (stepIndex: number) => void;
  dispose: () => void;
}

// Reusable scratch math objects (zero GC in loop)
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();

function damp(current: number, target: number, lambda: number, dt: number): number {
  return THREE.MathUtils.damp(current, target, lambda, dt);
}

/** Tracks disposable Three.js resources created by a chamber */
class ResourceBag {
  private geos: THREE.BufferGeometry[] = [];
  private mats: THREE.Material[] = [];
  private texs: THREE.Texture[] = [];

  geo<T extends THREE.BufferGeometry>(g: T): T {
    this.geos.push(g);
    return g;
  }
  mat<T extends THREE.Material>(m: T): T {
    this.mats.push(m);
    return m;
  }
  tex<T extends THREE.Texture>(t: T): T {
    this.texs.push(t);
    return t;
  }
  dispose(): void {
    this.geos.forEach((g) => g.dispose());
    this.mats.forEach((m) => m.dispose());
    this.texs.forEach((t) => t.dispose());
    this.geos = [];
    this.mats = [];
    this.texs = [];
  }
}

/** Shared architectural dark sanctuary chamber enclosure */
function buildSanctuaryChamber(
  root: THREE.Group,
  bag: ResourceBag,
  theme: ThemeDef,
  maxAnisotropy: number,
  radius = 12
): {
  accentLight: THREE.PointLight;
  rimLight: THREE.PointLight;
  dustPoints: THREE.Points;
  floorMat: THREE.MeshStandardMaterial;
  pillarStripMats: THREE.MeshStandardMaterial[];
  burstParticles: (origin: THREE.Vector3, colorHex: number) => void;
  updateFx: (dt: number, elapsed: number) => void;
} {
  const { map: floorMap, roughnessMap: floorRough } = createFloorTexture(
    theme.accentHex,
    theme.secondaryHex,
    maxAnisotropy
  );
  bag.tex(floorMap);
  bag.tex(floorRough);

  const floorMat = bag.mat(
    new THREE.MeshStandardMaterial({
      map: floorMap,
      roughnessMap: floorRough,
      roughness: 0.72,
      metalness: 0.25,
    })
  );
  const floor = new THREE.Mesh(bag.geo(new THREE.CircleGeometry(radius, 64)), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  floor.receiveShadow = true;
  root.add(floor);

  // Outer perimeter curb ring
  const metalTex = bag.tex(createBrushedMetalTexture('#28324a', maxAnisotropy));
  const darkMetalMat = bag.mat(
    new THREE.MeshStandardMaterial({
      color: 0x1b2438,
      map: metalTex,
      roughness: 0.42,
      metalness: 0.78,
    })
  );
  const trimBrassMat = bag.mat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(theme.metalHex),
      roughness: 0.26,
      metalness: 0.92,
    })
  );

  const curb = new THREE.Mesh(bag.geo(new THREE.TorusGeometry(radius - 0.3, 0.28, 12, 64)), darkMetalMat);
  curb.rotation.x = Math.PI / 2;
  curb.position.y = 0.08;
  root.add(curb);

  const innerFloorRing = new THREE.Mesh(bag.geo(new THREE.RingGeometry(4.4, 4.48, 64)), trimBrassMat);
  innerFloorRing.rotation.x = -Math.PI / 2;
  innerFloorRing.position.y = 0.02;
  innerFloorRing.material.polygonOffset = true;
  innerFloorRing.material.polygonOffsetFactor = -1;
  innerFloorRing.material.polygonOffsetUnits = -1;
  root.add(innerFloorRing);

  // 8 architectural sanctuary pillars positioned around the rim
  const pillarCount = 8;
  const pillarStripMats: THREE.MeshStandardMaterial[] = [];
  const colGeo = bag.geo(new THREE.BoxGeometry(0.85, 8.2, 0.85));
  const capGeo = bag.geo(new THREE.BoxGeometry(1.18, 0.35, 1.18));
  const stripGeo = bag.geo(new THREE.BoxGeometry(0.08, 5.4, 0.08));

  for (let i = 0; i < pillarCount; i++) {
    const angle = (i / pillarCount) * Math.PI * 2 + Math.PI / 8;
    const dist = radius - 1.15;
    const g = new THREE.Group();
    g.position.set(Math.cos(angle) * dist, 0, Math.sin(angle) * dist);
    g.rotation.y = -angle;

    const col = new THREE.Mesh(colGeo, darkMetalMat);
    col.position.y = 4.1;
    col.castShadow = false;
    col.receiveShadow = true;
    g.add(col);

    const base = new THREE.Mesh(capGeo, darkMetalMat);
    base.position.y = 0.175;
    g.add(base);

    const cap = new THREE.Mesh(capGeo, trimBrassMat);
    cap.position.y = 8.25;
    g.add(cap);

    const stripMat = bag.mat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(i % 2 === 0 ? theme.accentHex : theme.secondaryHex),
        emissive: new THREE.Color(i % 2 === 0 ? theme.accentHex : theme.secondaryHex),
        emissiveIntensity: 1.35,
        roughness: 0.3,
      })
    );
    pillarStripMats.push(stripMat);
    const strip = new THREE.Mesh(stripGeo, stripMat);
    strip.position.set(-0.46, 3.6, 0);
    g.add(strip);

    root.add(g);
  }

  // Overhead halo ring
  const halo = new THREE.Mesh(
    bag.geo(new THREE.TorusGeometry(6.6, 0.12, 12, 64)),
    bag.mat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(theme.accentHex),
        emissive: new THREE.Color(theme.accentHex),
        emissiveIntensity: 0.85,
        roughness: 0.3,
        metalness: 0.6,
      })
    )
  );
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 7.4;
  root.add(halo);

  // Soft radial contact shadow directly beneath the center pedestal
  const shadowTex = bag.tex(createContactShadowTexture());
  const shadowPlane = new THREE.Mesh(
    bag.geo(new THREE.PlaneGeometry(5.6, 5.6)),
    bag.mat(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.65,
      })
    )
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.015;
  root.add(shadowPlane);

  // Dynamic themed accent lights inside the chamber
  const accentLight = new THREE.PointLight(new THREE.Color(theme.accentHex), 18, 22, 1.5);
  accentLight.position.set(-4, 4.2, 4);
  root.add(accentLight);

  const rimLight = new THREE.PointLight(new THREE.Color(theme.secondaryHex), 14, 24, 1.5);
  rimLight.position.set(4.5, 3.8, -4.5);
  root.add(rimLight);

  // Ambient floating dust motes
  const dustCount = 120;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const r = 1.6 + Math.random() * (radius - 2.4);
    const a = Math.random() * Math.PI * 2;
    dustPos[i * 3] = Math.cos(a) * r;
    dustPos[i * 3 + 1] = 0.6 + Math.random() * 6.5;
    dustPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const dustGeo = bag.geo(new THREE.BufferGeometry());
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustPoints = new THREE.Points(
    dustGeo,
    bag.mat(
      new THREE.PointsMaterial({
        color: new THREE.Color(theme.accentHex).lerp(new THREE.Color('#ffffff'), 0.45),
        size: 0.065,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      })
    )
  );
  root.add(dustPoints);

  // Burst particle pool (up to 72 particles)
  const bCount = 72;
  const bPos = new Float32Array(bCount * 3);
  const bVel: THREE.Vector3[] = [];
  for (let i = 0; i < bCount; i++) {
    bPos[i * 3 + 1] = -999;
    bVel.push(new THREE.Vector3());
  }
  const bGeo = bag.geo(new THREE.BufferGeometry());
  bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
  const bMat = bag.mat(
    new THREE.PointsMaterial({
      color: 0xf59e0b,
      size: 0.16,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const bPoints = new THREE.Points(bGeo, bMat);
  bPoints.frustumCulled = false;
  root.add(bPoints);

  let burstLife = 0;
  const burstParticles = (origin: THREE.Vector3, colorHex: number) => {
    bMat.color.setHex(colorHex);
    bMat.opacity = 1;
    burstLife = 1.8;
    for (let i = 0; i < bCount; i++) {
      bPos[i * 3] = origin.x;
      bPos[i * 3 + 1] = origin.y;
      bPos[i * 3 + 2] = origin.z;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const speed = 1.6 + Math.random() * 4.2;
      bVel[i].set(
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.abs(Math.cos(phi)) * speed + 1.0,
        Math.sin(phi) * Math.sin(theta) * speed
      );
    }
    bGeo.attributes.position.needsUpdate = true;
  };

  const updateFx = (dt: number, elapsed: number) => {
    dustPoints.rotation.y = elapsed * 0.03;
    if (burstLife > 0) {
      burstLife = Math.max(0, burstLife - dt);
      bMat.opacity = Math.min(1, burstLife / 1.2);
      const arr = bGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < bCount; i++) {
        bVel[i].y -= 3.2 * dt;
        arr[i * 3] += bVel[i].x * dt;
        arr[i * 3 + 1] += bVel[i].y * dt;
        arr[i * 3 + 2] += bVel[i].z * dt;
      }
      bGeo.attributes.position.needsUpdate = true;
    }
  };

  return { accentLight, rimLight, dustPoints, floorMat, pillarStripMats, burstParticles, updateFx };
}

/** Shared composite stepped pedestal */
function buildPedestal(
  bag: ResourceBag,
  theme: ThemeDef,
  radius = 2.0,
  height = 0.72
): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = bag.mat(
    new THREE.MeshStandardMaterial({
      color: 0x172033,
      roughness: 0.45,
      metalness: 0.65,
    })
  );
  const trimMat = bag.mat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(theme.metalHex),
      roughness: 0.25,
      metalness: 0.92,
    })
  );

  const plinth = new THREE.Mesh(
    bag.geo(new THREE.CylinderGeometry(radius * 1.08, radius * 1.18, height * 0.35, 32)),
    bodyMat
  );
  plinth.position.y = height * 0.175;
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  g.add(plinth);

  const waist = new THREE.Mesh(
    bag.geo(new THREE.CylinderGeometry(radius * 0.92, radius * 0.98, height * 0.5, 32)),
    bodyMat
  );
  waist.position.y = height * 0.58;
  waist.receiveShadow = true;
  waist.castShadow = true;
  g.add(waist);

  const ring = new THREE.Mesh(
    bag.geo(new THREE.TorusGeometry(radius * 0.95, 0.045, 10, 48)),
    trimMat
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = height * 0.84;
  g.add(ring);

  const cap = new THREE.Mesh(
    bag.geo(new THREE.CylinderGeometry(radius * 0.96, radius * 0.94, height * 0.18, 32)),
    bag.mat(
      new THREE.MeshStandardMaterial({
        color: 0x101829,
        roughness: 0.32,
        metalness: 0.55,
      })
    )
  );
  cap.position.y = height * 0.91;
  cap.receiveShadow = true;
  g.add(cap);

  return g;
}

/**
 * PUZZLE 1 (& Daily 4-Ring Cipher): CONDUIT ALIGNMENT
 * Rotate concentric beveled rings in 60° steps to align every luminous channel with the golden axis pillar.
 */
function createConduitPuzzle(
  isDaily: boolean,
  theme: ThemeDef,
  maxAnisotropy: number,
  callbacks: SceneCallbacks
): PuzzleController {
  const root = new THREE.Group();
  const bag = new ResourceBag();
  const chamber = buildSanctuaryChamber(root, bag, theme, maxAnisotropy);
  const clickables: THREE.Object3D[] = [];

  const ringCount = isDaily ? 4 : 3;
  const pedestal = buildPedestal(bag, theme, isDaily ? 2.5 : 2.15, 0.72);
  root.add(pedestal);

  // Golden axis floor beam & front target monolith pointing along +Z
  const goldMat = bag.mat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.5,
      roughness: 0.2,
      metalness: 0.7,
    })
  );

  const axisBeam = new THREE.Mesh(bag.geo(new THREE.BoxGeometry(0.14, 0.04, 4.4)), goldMat);
  axisBeam.position.set(0, 0.04, 2.2);
  root.add(axisBeam);

  // Front target beacon monolith
  const beaconGroup = new THREE.Group();
  beaconGroup.position.set(0, 0, isDaily ? 3.45 : 3.05);
  const bBody = new THREE.Mesh(
    bag.geo(new THREE.CylinderGeometry(0.18, 0.28, 1.45, 6)),
    bag.mat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.75 }))
  );
  bBody.position.y = 0.725;
  bBody.castShadow = true;
  beaconGroup.add(bBody);
  const bGem = new THREE.Mesh(bag.geo(new THREE.OctahedronGeometry(0.22, 0)), goldMat);
  bGem.position.y = 1.72;
  beaconGroup.add(bGem);
  root.add(beaconGroup);

  // Central floating core crystal
  const coreMat = bag.mat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(theme.accentHex),
      emissive: new THREE.Color(theme.accentHex),
      emissiveIntensity: 1.0,
      roughness: 0.12,
      metalness: 0.25,
      clearcoat: 1.0,
    })
  );
  const coreMesh = new THREE.Mesh(bag.geo(new THREE.OctahedronGeometry(0.46, 0)), coreMat);
  coreMesh.position.set(0, 2.05, 0);
  coreMesh.castShadow = true;
  root.add(coreMesh);

  const coreCage = new THREE.Mesh(
    bag.geo(new THREE.TorusGeometry(0.68, 0.035, 10, 32)),
    bag.mat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(theme.metalHex),
        roughness: 0.22,
        metalness: 0.92,
      })
    )
  );
  coreCage.position.set(0, 2.05, 0);
  root.add(coreCage);

  // Seeded initial offsets (non-zero so puzzle isn't already solved)
  const rand = isDaily ? seededRand(hashDateSeed(getTodayDateKey())) : null;
  const startingSteps = isDaily
    ? [
        1 + Math.floor((rand ? rand() : 0.2) * 5),
        1 + Math.floor((rand ? rand() : 0.4) * 5),
        1 + Math.floor((rand ? rand() : 0.6) * 5),
        1 + Math.floor((rand ? rand() : 0.8) * 5),
      ]
    : [2, 4, 1];

  interface RingEntry {
    group: THREE.Group;
    notchMat: THREE.MeshStandardMaterial;
    baseMat: THREE.MeshStandardMaterial;
    step: number; // 0..5, aligned at 0
    currentAngle: number;
    targetAngle: number;
    baseY: number;
    hover: boolean;
  }
  const rings: RingEntry[] = [];

  for (let i = 0; i < ringCount; i++) {
    const rOuter = (isDaily ? 2.15 : 1.85) - i * 0.42;
    const g = new THREE.Group();
    const baseY = 0.86 + i * 0.14;
    g.position.set(0, baseY, 0);

    const baseMat = bag.mat(
      new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? 0x1d2842 : 0x24314f,
        roughness: 0.34,
        metalness: 0.78,
      })
    );

    const torus = new THREE.Mesh(bag.geo(new THREE.TorusGeometry(rOuter, 0.135, 14, 48)), baseMat);
    torus.rotation.x = Math.PI / 2;
    torus.castShadow = true;
    torus.receiveShadow = true;
    torus.userData.ringIndex = i;
    g.add(torus);
    clickables.push(torus);

    // 6 decorative tick notches around each ring for crisp 60° readability
    const tickMat = bag.mat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(theme.metalHex),
        roughness: 0.28,
        metalness: 0.9,
      })
    );
    for (let t = 1; t < 6; t++) {
      const a = (t / 6) * Math.PI * 2;
      const tick = new THREE.Mesh(bag.geo(new THREE.BoxGeometry(0.08, 0.1, 0.16)), tickMat);
      tick.position.set(Math.sin(a) * rOuter, 0.1, Math.cos(a) * rOuter);
      tick.rotation.y = a;
      g.add(tick);
    }

    // Glowing channel bridge marker at local +Z
    const notchMat = bag.mat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(theme.accentHex),
        emissive: new THREE.Color(theme.accentHex),
        emissiveIntensity: 1.65,
        roughness: 0.15,
      })
    );
    const marker = new THREE.Mesh(bag.geo(new THREE.BoxGeometry(0.24, 0.22, 0.34)), notchMat);
    marker.position.set(0, 0.08, rOuter);
    marker.userData.ringIndex = i;
    g.add(marker);
    clickables.push(marker);

    const notchLight = new THREE.Mesh(bag.geo(new THREE.SphereGeometry(0.11, 14, 14)), notchMat);
    notchLight.position.set(0, 0.24, rOuter);
    g.add(notchLight);

    const step = startingSteps[i] % 6;
    const angle = (step * Math.PI) / 3;
    g.rotation.y = angle;
    root.add(g);

    rings.push({
      group: g,
      notchMat,
      baseMat,
      step,
      currentAngle: angle,
      targetAngle: angle,
      baseY,
      hover: false,
    });
  }

  let moves = 0;
  let elapsedSolve = 0;
  let solved = false;
  let hoveredIdx: number | null = null;
  let lastAlignedCount = 0;

  const pushHud = () => {
    const aligned = rings.filter((r) => r.step % 6 === 0).length;
    callbacks.onHudUpdate({
      progressLabel: `${aligned} / ${ringCount}`,
      progressRatio: aligned / ringCount,
      statusKey: aligned === ringCount ? 'ringsAligned' : 'alignRings',
    });
  };
  pushHud();

  const onPointerDown = (obj: THREE.Object3D) => {
    if (solved) return;
    const idx = obj.userData.ringIndex;
    if (typeof idx !== 'number') return;

    const ring = rings[idx];
    ring.step = (ring.step + 1) % 6;
    ring.targetAngle += Math.PI / 3;
    moves += 1;
    callbacks.onMove(moves);

    const aligned = rings.filter((r) => r.step % 6 === 0).length;
    if (ring.step === 0) {
      soundEngine.ringLock(aligned - 1);
      ring.notchMat.color.setHex(0xf59e0b);
      ring.notchMat.emissive.setHex(0xf59e0b);
    } else {
      soundEngine.detent();
      ring.notchMat.color.set(theme.accentHex);
      ring.notchMat.emissive.set(theme.accentHex);
    }

    if (aligned > lastAlignedCount) {
      chamber.burstParticles(_v1.set(0, ring.baseY + 0.35, 0), 0xf59e0b);
    }
    lastAlignedCount = aligned;
    pushHud();

    if (aligned === ringCount) {
      solved = true;
      coreMat.color.setHex(0xf59e0b);
      coreMat.emissive.setHex(0xf59e0b);
      coreMat.emissiveIntensity = 2.6;
      chamber.burstParticles(_v1.set(0, 2.05, 0), 0xfbbf24);
      soundEngine.victory();
      window.setTimeout(() => {
        callbacks.onSolved(elapsedSolve, moves, 0);
      }, 650);
    }
  };

  const setHovered = (obj: THREE.Object3D | null) => {
    const idx = obj && typeof obj.userData.ringIndex === 'number' ? obj.userData.ringIndex : null;
    hoveredIdx = idx;
    rings.forEach((r, i) => {
      r.hover = i === hoveredIdx && !solved;
      r.baseMat.emissive.setHex(r.hover ? 0x1d4ed8 : 0x000000);
      r.baseMat.emissiveIntensity = r.hover ? 0.5 : 0;
    });
  };

  const revealHint = (stepIndex: number) => {
    if (solved) return;
    // Highlight the first misaligned ring gently
    const target = rings.find((r) => r.step % 6 !== 0);
    if (target) {
      target.notchMat.emissiveIntensity = 3.2;
      window.setTimeout(() => {
        if (!solved) target.notchMat.emissiveIntensity = 1.65;
      }, 1500);
    }
    callbacks.onHintText(String(stepIndex));
  };

  const update = (dt: number, elapsed: number) => {
    if (!solved) elapsedSolve += dt;
    rings.forEach((r) => {
      r.currentAngle = damp(r.currentAngle, r.targetAngle, 12, dt);
      r.group.rotation.y = r.currentAngle;
      const targetY = r.baseY + (r.hover ? 0.08 : 0) + (r.step === 0 ? Math.sin(elapsed * 3) * 0.015 : 0);
      r.group.position.y = damp(r.group.position.y, targetY, 10, dt);
    });

    coreMesh.rotation.y = elapsed * (solved ? 2.6 : 0.7);
    coreMesh.rotation.x = Math.sin(elapsed * 0.9) * 0.25;
    coreMesh.position.y = 2.05 + Math.sin(elapsed * 1.8) * 0.1;
    coreCage.rotation.x = elapsed * 0.55;
    coreCage.rotation.z = elapsed * 0.4;
    bGem.rotation.y = elapsed * 1.1;
    bGem.position.y = 1.72 + Math.sin(elapsed * 2.2) * 0.06;

    chamber.updateFx(dt, elapsed);
  };

  return {
    root,
    clickables,
    initialCamera: new THREE.Vector3(3.9, 4.6, 5.4),
    cameraTarget: new THREE.Vector3(0, 1.0, 0),
    minDistance: 3.5,
    maxDistance: 10.5,
    maxPolarAngle: Math.PI * 0.47,
    update,
    onPointerDown,
    setHovered,
    revealHint,
    dispose: () => bag.dispose(),
  };
}

/**
 * PUZZLE 2: THE HIDDEN ANGLE (Optical Illusion / Perspective Alignment)
 * Scattered floating brass & crystal fragments resolve into a golden Sacred Key from one secret viewpoint.
 */
function createHiddenAnglePuzzle(
  theme: ThemeDef,
  maxAnisotropy: number,
  callbacks: SceneCallbacks
): PuzzleController {
  const root = new THREE.Group();
  const bag = new ResourceBag();
  const chamber = buildSanctuaryChamber(root, bag, theme, maxAnisotropy);
  const clickables: THREE.Object3D[] = [];

  const pedestal = buildPedestal(bag, theme, 1.75, 0.65);
  root.add(pedestal);

  // Target golden viewing direction from origin
  const secretDir = new THREE.Vector3(-0.74, 0.34, 0.58).normalize();
  const center = new THREE.Vector3(0, 2.25, 0);

  // Subtle floor arrow shadow pointing gently toward the hidden side (clue!)
  const clueMat = bag.mat(
    new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    })
  );
  const clueArrow = new THREE.Mesh(bag.geo(new THREE.ConeGeometry(0.28, 1.35, 3)), clueMat);
  clueArrow.rotation.x = Math.PI / 2;
  const horiz = new THREE.Vector3(secretDir.x, 0, secretDir.z).normalize();
  clueArrow.position.set(horiz.x * 2.85, 0.03, horiz.z * 2.85);
  clueArrow.lookAt(horiz.x * 4.5, 0.03, horiz.z * 4.5);
  clueArrow.rotateX(Math.PI / 2);
  root.add(clueArrow);

  // Build fragments along rays from the secret viewpoint — so from that ONE angle,
  // they line up into a crisp radiant golden diamond/key cross!
  const keyLocalPoints: Array<{ u: number; v: number; depth: number; kind: 'box' | 'ring' | 'oct' | 'cyl'; sx: number; sy: number; sz: number }> = [
    // Key head ring (top)
    { u: 0, v: 0.85, depth: 0.8, kind: 'ring', sx: 0.52, sy: 0.52, sz: 0.52 },
    // Key shaft segments displaced at wildly different depths!
    { u: 0, v: 0.25, depth: -1.45, kind: 'cyl', sx: 0.14, sy: 0.72, sz: 0.14 },
    { u: 0, v: -0.35, depth: 1.55, kind: 'cyl', sx: 0.14, sy: 0.65, sz: 0.14 },
    { u: 0, v: -0.85, depth: -0.85, kind: 'oct', sx: 0.24, sy: 0.24, sz: 0.24 },
    // Key teeth protruding to the side
    { u: 0.42, v: -0.45, depth: 1.15, kind: 'box', sx: 0.62, sy: 0.18, sz: 0.18 },
    { u: 0.34, v: -0.78, depth: -1.65, kind: 'box', sx: 0.46, sy: 0.16, sz: 0.16 },
    // Halo framing shards
    { u: -0.95, v: 0.25, depth: -1.2, kind: 'oct', sx: 0.18, sy: 0.18, sz: 0.18 },
    { u: 0.95, v: 0.25, depth: 1.25, kind: 'oct', sx: 0.18, sy: 0.18, sz: 0.18 },
  ];

  // Construct orthonormal basis around secretDir
  const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), secretDir).normalize();
  const up = new THREE.Vector3().crossVectors(secretDir, right).normalize();

  const goldMat = bag.mat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(theme.metalHex),
      emissive: 0x1a1204,
      emissiveIntensity: 0.4,
      roughness: 0.22,
      metalness: 0.92,
      clearcoat: 0.6,
    })
  );
  const shardMat = bag.mat(
    new THREE.MeshPhysicalMaterial({
      color: 0x94a3b8,
      emissive: new THREE.Color(theme.accentHex),
      emissiveIntensity: 0.25,
      roughness: 0.18,
      metalness: 0.85,
    })
  );

  interface FragEntry {
    mesh: THREE.Mesh;
    alignedPos: THREE.Vector3;
    scatteredPos: THREE.Vector3;
    homeMat: THREE.MeshPhysicalMaterial;
  }
  const fragments: FragEntry[] = [];

  keyLocalPoints.forEach((pt, idx) => {
    let geo: THREE.BufferGeometry;
    if (pt.kind === 'ring') {
      geo = bag.geo(new THREE.TorusGeometry(pt.sx, 0.11, 16, 40));
    } else if (pt.kind === 'cyl') {
      geo = bag.geo(new THREE.CylinderGeometry(pt.sx, pt.sx, pt.sy, 12));
    } else if (pt.kind === 'oct') {
      geo = bag.geo(new THREE.OctahedronGeometry(pt.sx, 0));
    } else {
      geo = bag.geo(new THREE.BoxGeometry(pt.sx, pt.sy, pt.sz));
    }
    const mat = idx < 6 ? goldMat : shardMat;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;

    // Exact orthographic-like alignment position along the viewing ray
    const alignedPos = new THREE.Vector3()
      .copy(center)
      .addScaledVector(right, pt.u)
      .addScaledVector(up, pt.v);

    // Displace along secretDir so perspective shifts it wildly until viewed from secretDir
    // Perspective scaling factor relative to reference distance (7.2)
    const refDist = 7.2;
    const depth = pt.depth;
    const scaleFactor = (refDist - depth) / refDist;
    const scatteredPos = new THREE.Vector3()
      .copy(center)
      .addScaledVector(right, pt.u * scaleFactor)
      .addScaledVector(up, pt.v * scaleFactor)
      .addScaledVector(secretDir, depth);

    mesh.position.copy(scatteredPos);
    mesh.lookAt(new THREE.Vector3().copy(mesh.position).add(secretDir));
    if (pt.kind === 'cyl') {
      // Align cylinder along up axis
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), up);
    }

    mesh.scale.setScalar(scaleFactor);
    root.add(mesh);
    fragments.push({ mesh, alignedPos, scatteredPos, homeMat: mat });
  });

  // Glowing resonance beacon ring hovering above pedestal
  const resonanceRingMat = bag.mat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(theme.accentHex),
      emissive: new THREE.Color(theme.accentHex),
      emissiveIntensity: 1.0,
      roughness: 0.25,
      metalness: 0.6,
    })
  );
  const resonanceRing = new THREE.Mesh(
    bag.geo(new THREE.TorusGeometry(1.45, 0.04, 12, 64)),
    resonanceRingMat
  );
  resonanceRing.rotation.x = Math.PI / 2;
  resonanceRing.position.y = 0.78;
  root.add(resonanceRing);

  let elapsedSolve = 0;
  let solved = false;
  let holdTimer = 0;
  let lastHudTick = 0;

  // Helper beacon only shown when hint 2+ requested
  const beaconHint = new THREE.Mesh(
    bag.geo(new THREE.SphereGeometry(0.18, 16, 16)),
    bag.mat(
      new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0,
      })
    )
  );
  beaconHint.position.copy(center).addScaledVector(secretDir, 3.8);
  root.add(beaconHint);

  callbacks.onHudUpdate({
    progressLabel: '0%',
    progressRatio: 0,
    statusKey: 'orbitToAlign',
    secondaryValue: '0°',
  });

  const revealHint = (stepIndex: number) => {
    if (stepIndex >= 1) {
      clueMat.opacity = 0.92;
      (beaconHint.material as THREE.MeshBasicMaterial).opacity = 0.85;
    }
    callbacks.onHintText(String(stepIndex));
  };

  const update = (dt: number, elapsed: number, camera: THREE.PerspectiveCamera) => {
    if (!solved) elapsedSolve += dt;

    // Direction from center toward camera
    _v1.copy(camera.position).sub(center).normalize();
    const dot = Math.max(-1, Math.min(1, _v1.dot(secretDir)));
    const angleDeg = THREE.MathUtils.radToDeg(Math.acos(dot));
    const closeness = Math.max(0, Math.min(1, 1 - (angleDeg - 6) / 68));

    // Smoothly glow pedestal ring as player gets closer
    resonanceRingMat.color.setHex(closeness > 0.78 ? 0xf59e0b : new THREE.Color(theme.accentHex).getHex());
    resonanceRingMat.emissive.setHex(closeness > 0.78 ? 0xf59e0b : new THREE.Color(theme.accentHex).getHex());
    resonanceRingMat.emissiveIntensity = 0.8 + closeness * 2.2;
    goldMat.emissiveIntensity = 0.25 + closeness * 1.45;
    goldMat.emissive.setHex(closeness > 0.7 ? 0xf59e0b : 0x1a1204);

    if (!solved) {
      // Gentle magnetic snap when very close (< 13°)
      const isLocking = angleDeg < 13;
      if (isLocking) {
        holdTimer += dt;
        if (holdTimer > 0.55) {
          solved = true;
          callbacks.onMove(1);
          soundEngine.reveal();
          soundEngine.victory();
          chamber.burstParticles(center, 0xfbbf24);
          callbacks.onHudUpdate({
            progressLabel: '100%',
            progressRatio: 1,
            statusKey: 'alignedSnap',
          });
          window.setTimeout(() => callbacks.onSolved(elapsedSolve, 1, 0), 750);
        }
      } else {
        holdTimer = Math.max(0, holdTimer - dt * 2);
      }

      if (elapsed - lastHudTick > 0.08) {
        lastHudTick = elapsed;
        const pct = Math.round(closeness * 100);
        callbacks.onHudUpdate({
          progressLabel: `${pct}%`,
          progressRatio: closeness,
          statusKey:
            angleDeg < 16 ? 'veryClose' : closeness > 0.5 ? 'gettingClose' : 'orbitToAlign',
          secondaryValue: `${Math.round(angleDeg)}°`,
        });
      }
    } else {
      // Snap fragments into unified shining golden key!
      fragments.forEach((f) => {
        f.mesh.position.lerp(f.alignedPos, Math.min(1, dt * 6));
        f.mesh.scale.lerp(_v2.set(1, 1, 1), Math.min(1, dt * 6));
      });
      goldMat.emissiveIntensity = 1.85 + Math.sin(elapsed * 4) * 0.3;
    }

    clueMat.opacity = solved ? 0 : Math.max(0.28, 0.45 + Math.sin(elapsed * 2.5) * 0.14);
    chamber.updateFx(dt, elapsed);
  };

  return {
    root,
    clickables,
    initialCamera: new THREE.Vector3(4.8, 1.5, 4.9),
    cameraTarget: center.clone(),
    minDistance: 4.5,
    maxDistance: 10.5,
    maxPolarAngle: Math.PI * 0.54,
    update,
    onPointerDown: () => {},
    setHovered: () => {},
    revealHint,
    dispose: () => bag.dispose(),
  };
}

/**
 * PUZZLE 3: THE QUANTUM BALANCE (Logic & Weight Deduction)
 * Deduce the hidden mass of the sealed Mystery Core on the left pan using 5 numbered cylinders.
 */
function createQuantumBalancePuzzle(
  theme: ThemeDef,
  maxAnisotropy: number,
  callbacks: SceneCallbacks
): PuzzleController {
  const root = new THREE.Group();
  const bag = new ResourceBag();
  const chamber = buildSanctuaryChamber(root, bag, theme, maxAnisotropy);
  const clickables: THREE.Object3D[] = [];

  // Possible targets solvable with {1, 2, 3, 5, 8}
  const targetMassOptions = [7, 9, 11, 12, 14];
  const mysteryMass = targetMassOptions[Math.floor(Math.random() * targetMassOptions.length)];

  const pedestal = buildPedestal(bag, theme, 2.35, 0.48);
  root.add(pedestal);

  const brassMat = bag.mat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(theme.metalHex),
      roughness: 0.24,
      metalness: 0.92,
    })
  );
  const darkMetalMat = bag.mat(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.4,
      metalness: 0.78,
    })
  );

  // Central balance pillar
  const pillar = new THREE.Mesh(bag.geo(new THREE.CylinderGeometry(0.18, 0.34, 2.85, 20)), darkMetalMat);
  pillar.position.set(0, 1.88, 0);
  pillar.castShadow = true;
  root.add(pillar);

  const fulcrumGlowMat = bag.mat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(theme.accentHex),
      emissive: new THREE.Color(theme.accentHex),
      emissiveIntensity: 1.5,
      roughness: 0.2,
    })
  );
  const fulcrumOrb = new THREE.Mesh(bag.geo(new THREE.OctahedronGeometry(0.24, 0)), fulcrumGlowMat);
  fulcrumOrb.position.set(0, 3.35, 0);
  root.add(fulcrumOrb);

  // Pivoting balance beam
  const beamGroup = new THREE.Group();
  beamGroup.position.set(0, 3.05, 0);
  root.add(beamGroup);

  const beamBar = new THREE.Mesh(bag.geo(new THREE.BoxGeometry(4.8, 0.16, 0.22)), brassMat);
  beamBar.castShadow = true;
  beamGroup.add(beamBar);

  // Twin hanging pans
  const createPan = (x: number) => {
    const panGroup = new THREE.Group();
    panGroup.position.set(x, 0, 0);
    // Suspension rods
    const rodL = new THREE.Mesh(bag.geo(new THREE.CylinderGeometry(0.025, 0.025, 1.55, 8)), brassMat);
    rodL.position.set(-0.38, -0.78, 0);
    rodL.rotation.z = 0.22;
    panGroup.add(rodL);
    const rodR = new THREE.Mesh(bag.geo(new THREE.CylinderGeometry(0.025, 0.025, 1.55, 8)), brassMat);
    rodR.position.set(0.38, -0.78, 0);
    rodR.rotation.z = -0.22;
    panGroup.add(rodR);

    const dish = new THREE.Mesh(bag.geo(new THREE.CylinderGeometry(0.92, 0.68, 0.16, 28)), darkMetalMat);
    dish.position.set(0, -1.52, 0);
    dish.castShadow = true;
    dish.receiveShadow = true;
    panGroup.add(dish);

    const rim = new THREE.Mesh(bag.geo(new THREE.TorusGeometry(0.9, 0.04, 10, 32)), brassMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, -1.44, 0);
    panGroup.add(rim);

    beamGroup.add(panGroup);
    return panGroup;
  };

  const leftPan = createPan(-2.15);
  const rightPan = createPan(2.15);

  // Mystery Core on the left pan
  const qTex = bag.tex(createLabelBadgeTexture('?', '#171f38', '#f59e0b', '#f59e0b', maxAnisotropy));
  const mysteryCore = new THREE.Mesh(
    bag.geo(new THREE.CylinderGeometry(0.46, 0.52, 0.88, 24)),
    bag.mat(
      new THREE.MeshStandardMaterial({
        map: qTex,
        emissive: new THREE.Color(theme.secondaryHex),
        emissiveIntensity: 0.45,
        roughness: 0.26,
        metalness: 0.6,
      })
    )
  );
  mysteryCore.position.set(0, -1.0, 0);
  mysteryCore.castShadow = true;
  leftPan.add(mysteryCore);

  // Weight rack at the front of the room
  const rack = new THREE.Mesh(
    bag.geo(new THREE.BoxGeometry(5.2, 0.24, 1.15)),
    darkMetalMat
  );
  rack.position.set(0, 0.12, 2.75);
  rack.receiveShadow = true;
  root.add(rack);

  const weightsData = [1, 2, 3, 5, 8];
  const colorPalette = ['#38bdf8', '#60a5fa', '#818cf8', '#a78bfa', '#f59e0b'];

  interface WeightItem {
    mass: number;
    mesh: THREE.Mesh;
    onPan: boolean;
    rackPos: THREE.Vector3;
    panOffset: THREE.Vector3;
    mat: THREE.MeshStandardMaterial;
  }
  const weights: WeightItem[] = [];

  weightsData.forEach((mass, i) => {
    const labelTex = bag.tex(
      createLabelBadgeTexture(String(mass), '#0f172a', '#f8fafc', colorPalette[i], maxAnisotropy)
    );
    const height = 0.36 + i * 0.085;
    const mat = bag.mat(
      new THREE.MeshStandardMaterial({
        map: labelTex,
        color: 0xffffff,
        roughness: 0.28,
        metalness: 0.55,
      })
    );
    const mesh = new THREE.Mesh(bag.geo(new THREE.CylinderGeometry(0.32, 0.34, height, 24)), mat);
    mesh.castShadow = true;
    const rackPos = new THREE.Vector3(-1.95 + i * 0.97, 0.24 + height / 2, 2.75);
    mesh.position.copy(rackPos);
    mesh.userData.weightIndex = i;
    root.add(mesh);
    clickables.push(mesh);

    const ang = (i / weightsData.length) * Math.PI * 2;
    const panOffset = new THREE.Vector3(Math.cos(ang) * 0.42, -1.44 + height / 2, Math.sin(ang) * 0.42);
    weights.push({ mass, mesh, onPan: false, rackPos, panOffset, mat });
  });

  // Visual balance arc needle indicator mounted atop fulcrum
  let beamAngle = 0;
  let beamVel = 0;
  let rightMass = 0;
  let moves = 0;
  let elapsedSolve = 0;
  let solved = false;
  let lockHold = 0;

  const updateHud = () => {
    const diff = rightMass - mysteryMass;
    const statusKey =
      rightMass === 0
        ? 'scaleEmpty'
        : diff === 0
        ? 'scaleBalanced'
        : diff < 0
        ? 'scaleTooLight'
        : 'scaleTooHeavy';
    const ratio = Math.max(0, 1 - Math.abs(diff) / mysteryMass);
    callbacks.onHudUpdate({
      progressLabel: `${rightMass} kg`,
      progressRatio: rightMass === 0 ? 0 : Math.min(1, ratio),
      statusKey,
      secondaryValue: diff === 0 ? '0' : diff > 0 ? `+` : `-`,
    });
  };
  updateHud();

  const onPointerDown = (obj: THREE.Object3D) => {
    if (solved) return;
    const idx = obj.userData.weightIndex;
    if (typeof idx !== 'number') return;

    const w = weights[idx];
    w.onPan = !w.onPan;
    moves += 1;
    callbacks.onMove(moves);
    soundEngine.weightToggle(w.onPan);

    // Re-parent visually to the pan or back to root
    if (w.onPan) {
      rightPan.add(w.mesh);
      w.mesh.position.copy(w.panOffset);
      w.mat.emissive.setHex(0x1e3a8a);
      w.mat.emissiveIntensity = 0.45;
    } else {
      root.add(w.mesh);
      w.mesh.position.copy(w.rackPos);
      w.mat.emissive.setHex(0x000000);
      w.mat.emissiveIntensity = 0;
    }

    rightMass = weights.reduce((s, item) => s + (item.onPan ? item.mass : 0), 0);
    updateHud();
  };

  const setHovered = (obj: THREE.Object3D | null) => {
    const idx = obj && typeof obj.userData.weightIndex === 'number' ? obj.userData.weightIndex : null;
    weights.forEach((w, i) => {
      if (i === idx && !solved) {
        w.mesh.scale.setScalar(1.08);
      } else {
        w.mesh.scale.setScalar(1.0);
      }
    });
  };

  const revealHint = (stepIndex: number) => {
    callbacks.onHintText(String(stepIndex));
  };

  const update = (dt: number, elapsed: number) => {
    if (!solved) elapsedSolve += dt;

    // Torque-based spring-damper physics on the balance beam
    const diff = mysteryMass - rightMass; // positive => left is heavier (tilt left / +Z)
    const targetAngle = THREE.MathUtils.clamp(diff * 0.045, -0.34, 0.34);
    const stiffness = 28;
    const damping = 5.5;
    const accel = (targetAngle - beamAngle) * stiffness - beamVel * damping;
    beamVel += accel * dt;
    beamAngle += beamVel * dt;

    beamGroup.rotation.z = beamAngle;
    // Counter-rotate pans so dishes stay strictly horizontal!
    leftPan.rotation.z = -beamAngle;
    rightPan.rotation.z = -beamAngle;

    const balanced = rightMass === mysteryMass && rightMass > 0;
    fulcrumGlowMat.color.setHex(balanced ? 0x10b981 : new THREE.Color(theme.accentHex).getHex());
    fulcrumGlowMat.emissive.setHex(balanced ? 0x10b981 : new THREE.Color(theme.accentHex).getHex());
    fulcrumOrb.rotation.y = elapsed * (balanced ? 3.2 : 0.8);

    if (balanced && !solved && Math.abs(beamAngle) < 0.03) {
      lockHold += dt;
      if (lockHold > 0.65) {
        solved = true;
        soundEngine.victory();
        chamber.burstParticles(_v1.set(0, 3.2, 0), 0x10b981);
        window.setTimeout(() => callbacks.onSolved(elapsedSolve, moves, 0), 700);
      }
    } else if (!balanced) {
      lockHold = 0;
    }

    chamber.updateFx(dt, elapsed);
  };

  return {
    root,
    clickables,
    initialCamera: new THREE.Vector3(0.4, 3.85, 7.3),
    cameraTarget: new THREE.Vector3(0, 1.65, 0.6),
    minDistance: 4.5,
    maxDistance: 11.5,
    maxPolarAngle: Math.PI * 0.48,
    update,
    onPointerDown,
    setHovered,
    revealHint,
    dispose: () => bag.dispose(),
  };
}

/**
 * PUZZLE 4: ECHO MATRIX (Speed Mind — Spatial Memory & Time Pressure)
 * 6 radial crystal resonator pads around a central hourglass pillar.
 * 3 escalating rounds (3 -> 4 -> 5 tones) with color + pitch + engraved symbol coding.
 */
function createEchoMatrixPuzzle(
  theme: ThemeDef,
  maxAnisotropy: number,
  callbacks: SceneCallbacks
): PuzzleController {
  const root = new THREE.Group();
  const bag = new ResourceBag();
  const chamber = buildSanctuaryChamber(root, bag, theme, maxAnisotropy);
  const clickables: THREE.Object3D[] = [];

  const pedestal = buildPedestal(bag, theme, 2.55, 0.52);
  root.add(pedestal);

  // Central hourglass energy core
  const centerCoreMat = bag.mat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(theme.accentHex),
      emissive: new THREE.Color(theme.accentHex),
      emissiveIntensity: 1.4,
      roughness: 0.2,
      metalness: 0.4,
    })
  );
  const centerCore = new THREE.Mesh(bag.geo(new THREE.OctahedronGeometry(0.42, 0)), centerCoreMat);
  centerCore.position.set(0, 1.75, 0);
  root.add(centerCore);

  // Countdown ring around the central pillar
  const timerRing = new THREE.Mesh(
    bag.geo(new THREE.TorusGeometry(0.88, 0.055, 10, 48)),
    bag.mat(
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.4,
      })
    )
  );
  timerRing.rotation.x = Math.PI / 2;
  timerRing.position.set(0, 0.72, 0);
  root.add(timerRing);

  const padConfigs: Array<{ hex: string; sym: 'circle' | 'triangle' | 'square' | 'diamond' | 'hex' | 'cross' }> = [
    { hex: '#38bdf8', sym: 'circle' },
    { hex: '#a78bfa', sym: 'triangle' },
    { hex: '#34d399', sym: 'square' },
    { hex: '#fbbf24', sym: 'diamond' },
    { hex: '#fb7185', sym: 'hex' },
    { hex: '#60a5fa', sym: 'cross' },
  ];

  interface PadEntry {
    mesh: THREE.Mesh;
    mat: THREE.MeshStandardMaterial;
    colorHex: string;
    baseY: number;
    glow: number;
    pressAnim: number;
  }
  const pads: PadEntry[] = [];

  padConfigs.forEach((cfg, i) => {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
    const r = 1.75;
    const symTex = bag.tex(createGlyphSymbolTexture(cfg.sym, cfg.hex, maxAnisotropy));
    const mat = bag.mat(
      new THREE.MeshStandardMaterial({
        map: symTex,
        color: 0xffffff,
        emissive: new THREE.Color(cfg.hex),
        emissiveIntensity: 0.28,
        roughness: 0.25,
        metalness: 0.55,
      })
    );
    const mesh = new THREE.Mesh(bag.geo(new THREE.CylinderGeometry(0.46, 0.52, 0.34, 6)), mat);
    mesh.position.set(Math.cos(a) * r, 0.72, Math.sin(a) * r);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.padIndex = i;
    root.add(mesh);
    clickables.push(mesh);
    pads.push({ mesh, mat, colorHex: cfg.hex, baseY: 0.72, glow: 0, pressAnim: 0 });
  });

  // Pre-build 3 escalating rounds (3, 4, 5 steps)
  const roundLengths = [3, 4, 5];
  const fullSeq: number[] = [];
  for (let i = 0; i < 5; i++) {
    let next = Math.floor(Math.random() * 6);
    if (i > 0 && next === fullSeq[i - 1]) next = (next + 2) % 6;
    fullSeq.push(next);
  }

  let currentRound = 0;
  let playerPos = 0;
  let lives = 3;
  let moves = 0;
  let elapsedSolve = 0;
  let solved = false;
  let failed = false;
  let mode: 'idle' | 'playing' | 'input' = 'idle';
  let seqTimer = 0;
  let seqCursor = 0;
  let roundTimeLeft = 20;
  const maxRoundTime = 20;
  let disposed = false;

  const pushHud = (statusKey: string) => {
    callbacks.onHudUpdate({
      progressLabel: `${currentRound + 1} / ${roundLengths.length}`,
      progressRatio: (currentRound + playerPos / roundLengths[currentRound]) / roundLengths.length,
      statusKey,
      timerSec: mode === 'input' ? roundTimeLeft : undefined,
      livesLeft: lives,
      maxLives: 3,
    });
  };

  const startRoundPlayback = () => {
    if (disposed || solved || failed) return;
    mode = 'playing';
    seqCursor = 0;
    seqTimer = 0.55;
    playerPos = 0;
    roundTimeLeft = maxRoundTime;
    pushHud('watchSequence');
  };

  // Start after a brief settle
  window.setTimeout(startRoundPlayback, 450);

  const flashPad = (idx: number, strong = true) => {
    const p = pads[idx];
    if (!p) return;
    p.glow = strong ? 1.0 : 0.6;
    p.pressAnim = 1.0;
    soundEngine.echoNote(idx);
  };

  const onPointerDown = (obj: THREE.Object3D) => {
    if (solved || failed || mode !== 'input') return;
    const idx = obj.userData.padIndex;
    if (typeof idx !== 'number') return;

    moves += 1;
    callbacks.onMove(moves);
    flashPad(idx, true);

    const expected = fullSeq[playerPos];
    if (idx === expected) {
      playerPos += 1;
      const targetLen = roundLengths[currentRound];
      if (playerPos >= targetLen) {
        if (currentRound === roundLengths.length - 1) {
          solved = true;
          mode = 'idle';
          soundEngine.victory();
          chamber.burstParticles(_v1.set(0, 1.8, 0), 0x34d399);
          callbacks.onHudUpdate({
            progressLabel: '3 / 3',
            progressRatio: 1,
            statusKey: 'roundCleared',
            livesLeft: lives,
            maxLives: 3,
          });
          window.setTimeout(() => callbacks.onSolved(elapsedSolve, moves, 3 - lives), 750);
        } else {
          currentRound += 1;
          mode = 'idle';
          soundEngine.ringLock(currentRound);
          chamber.burstParticles(_v1.set(0, 1.8, 0), 0x38bdf8);
          pushHud('roundCleared');
          window.setTimeout(startRoundPlayback, 950);
        }
      } else {
        pushHud('yourTurn');
      }
    } else {
      lives -= 1;
      soundEngine.error();
      if (lives <= 0) {
        failed = true;
        mode = 'idle';
        callbacks.onFailed('reasonOutOfLives');
      } else {
        mode = 'idle';
        pushHud('mistakeRetry');
        window.setTimeout(startRoundPlayback, 1050);
      }
    }
  };

  const setHovered = (obj: THREE.Object3D | null) => {
    const idx = obj && typeof obj.userData.padIndex === 'number' ? obj.userData.padIndex : null;
    pads.forEach((p, i) => {
      if (i === idx && mode === 'input') {
        p.mesh.scale.setScalar(1.06);
      } else {
        p.mesh.scale.setScalar(1.0);
      }
    });
  };

  const revealHint = (stepIndex: number) => {
    if (mode === 'input' && !solved && !failed) {
      const nextPad = fullSeq[playerPos];
      if (typeof nextPad === 'number') {
        pads[nextPad].glow = 0.85;
      }
    }
    callbacks.onHintText(String(stepIndex));
  };

  const update = (dt: number, elapsed: number) => {
    if (!solved && !failed) elapsedSolve += dt;

    if (mode === 'playing') {
      seqTimer -= dt;
      if (seqTimer <= 0) {
        const len = roundLengths[currentRound];
        if (seqCursor < len) {
          flashPad(fullSeq[seqCursor], true);
          seqCursor += 1;
          seqTimer = 0.62;
        } else {
          mode = 'input';
          pushHud('yourTurn');
        }
      }
    } else if (mode === 'input') {
      roundTimeLeft = Math.max(0, roundTimeLeft - dt);
      timerRing.scale.setScalar(0.55 + (roundTimeLeft / maxRoundTime) * 0.55);
      if (Math.floor(elapsed * 5) !== Math.floor((elapsed - dt) * 5)) {
        pushHud('yourTurn');
      }
      if (roundTimeLeft <= 0) {
        failed = true;
        mode = 'idle';
        soundEngine.failure();
        callbacks.onFailed('reasonTimeout');
      }
    }

    pads.forEach((p) => {
      p.glow = damp(p.glow, 0, 5.2, dt);
      p.pressAnim = damp(p.pressAnim, 0, 8.5, dt);
      p.mat.emissiveIntensity = 0.25 + p.glow * 2.4;
      p.mesh.position.y = p.baseY + p.pressAnim * 0.24;
    });

    centerCore.rotation.y = elapsed * (mode === 'input' ? 1.8 : 0.7);
    centerCore.position.y = 1.75 + Math.sin(elapsed * 2.4) * 0.08;
    chamber.updateFx(dt, elapsed);
  };

  return {
    root,
    clickables,
    initialCamera: new THREE.Vector3(0, 5.1, 5.4),
    cameraTarget: new THREE.Vector3(0, 0.9, 0),
    minDistance: 4.0,
    maxDistance: 10.5,
    maxPolarAngle: Math.PI * 0.46,
    update,
    onPointerDown,
    setHovered,
    revealHint,
    dispose: () => {
      disposed = true;
      bag.dispose();
    },
  };
}

/**
 * PUZZLE 5: THE IMPOSSIBLE ROOM ("Nothing Is What It Seems")
 * Viral rule-breaking chamber with 3 unexpected logical secrets:
 *   Seal 1: Orbit behind the central pedestal to discover & tap the hidden Rear Switch.
 *   Seal 2: Tap the hanging Overhead Lamp fixture to trigger UV Violet Mode and tap the revealed Floor Sigil.
 *   Seal 3: Defy the giant red "DECOY" button by tapping it 3 times — it lifts away to reveal the Golden Core Key!
 */
function createImpossibleRoomPuzzle(
  theme: ThemeDef,
  maxAnisotropy: number,
  callbacks: SceneCallbacks
): PuzzleController {
  const root = new THREE.Group();
  const bag = new ResourceBag();
  const chamber = buildSanctuaryChamber(root, bag, theme, maxAnisotropy);
  const clickables: THREE.Object3D[] = [];

  // Towering Exit Vault Door at -Z with 3 lock seals
  const vaultGroup = new THREE.Group();
  vaultGroup.position.set(0, 0, -4.6);
  const doorFrameMat = bag.mat(
    new THREE.MeshStandardMaterial({ color: 0x161f33, roughness: 0.42, metalness: 0.78 })
  );
  const brassMat = bag.mat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(theme.metalHex),
      roughness: 0.25,
      metalness: 0.92,
    })
  );
  const doorMat = bag.mat(
    new THREE.MeshStandardMaterial({ color: 0x1f2940, roughness: 0.36, metalness: 0.85 })
  );

  const frameL = new THREE.Mesh(bag.geo(new THREE.BoxGeometry(0.65, 5.1, 0.75)), doorFrameMat);
  frameL.position.set(-2.1, 2.55, 0);
  vaultGroup.add(frameL);
  const frameR = new THREE.Mesh(bag.geo(new THREE.BoxGeometry(0.65, 5.1, 0.75)), doorFrameMat);
  frameR.position.set(2.1, 2.55, 0);
  vaultGroup.add(frameR);
  const lintel = new THREE.Mesh(bag.geo(new THREE.BoxGeometry(4.9, 0.65, 0.88)), brassMat);
  lintel.position.set(0, 5.1, 0);
  vaultGroup.add(lintel);

  // Sliding double vault leaves
  const doorL = new THREE.Mesh(bag.geo(new THREE.BoxGeometry(1.78, 4.7, 0.28)), doorMat);
  doorL.position.set(-0.9, 2.35, 0);
  vaultGroup.add(doorL);
  const doorR = new THREE.Mesh(bag.geo(new THREE.BoxGeometry(1.78, 4.7, 0.28)), doorMat);
  doorR.position.set(0.9, 2.35, 0);
  vaultGroup.add(doorR);

  // Golden horizon portal glow revealed when vault slides open
  const portalGlow = new THREE.Mesh(
    bag.geo(new THREE.PlaneGeometry(3.6, 4.6)),
    bag.mat(new THREE.MeshBasicMaterial({ color: 0xfbbf24 }))
  );
  portalGlow.position.set(0, 2.3, -0.3);
  vaultGroup.add(portalGlow);

  // 3 Lock seal orbs across the lintel
  const lockMats: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 3; i++) {
    const lm = bag.mat(
      new THREE.MeshStandardMaterial({
        color: 0x334155,
        emissive: 0x334155,
        emissiveIntensity: 0.4,
        roughness: 0.2,
        metalness: 0.6,
      })
    );
    lockMats.push(lm);
    const orb = new THREE.Mesh(bag.geo(new THREE.OctahedronGeometry(0.24, 0)), lm);
    orb.position.set(-1.15 + i * 1.15, 5.1, 0.56);
    vaultGroup.add(orb);
  }
  root.add(vaultGroup);

  // Central Pedestal housing the giant red "DECOY" button on top & HIDDEN REAR SWITCH behind it!
  const pedestal = buildPedestal(bag, theme, 1.35, 1.05);
  root.add(pedestal);

  // Giant Red DECOY dome button
  const decoyTex = bag.tex(createDecoyButtonTexture('DO NOT', '#fbbf24', maxAnisotropy));
  const decoyCapMat = bag.mat(
    new THREE.MeshPhysicalMaterial({
      map: decoyTex,
      roughness: 0.18,
      metalness: 0.15,
      clearcoat: 1.0,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.45,
    })
  );
  const decoyGroup = new THREE.Group();
  decoyGroup.position.set(0, 1.18, 0);
  const decoyBaseRing = new THREE.Mesh(bag.geo(new THREE.TorusGeometry(0.86, 0.085, 12, 36)), brassMat);
  decoyBaseRing.rotation.x = Math.PI / 2;
  decoyGroup.add(decoyBaseRing);

  const decoyCap = new THREE.Mesh(bag.geo(new THREE.CylinderGeometry(0.76, 0.82, 0.28, 32)), decoyCapMat);
  decoyCap.position.y = 0.12;
  decoyCap.castShadow = true;
  decoyCap.userData.secretAction = 'decoy';
  decoyGroup.add(decoyCap);
  clickables.push(decoyCap);
  root.add(decoyGroup);

  // Hidden Golden Core Key tucked UNDER the decoy button!
  const goldenKeyMat = bag.mat(
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.8,
      roughness: 0.15,
      metalness: 0.9,
    })
  );
  const goldenKey = new THREE.Mesh(bag.geo(new THREE.OctahedronGeometry(0.32, 0)), goldenKeyMat);
  goldenKey.position.set(0, 1.24, 0);
  goldenKey.visible = false;
  goldenKey.userData.secretAction = 'goldenKey';
  root.add(goldenKey);
  clickables.push(goldenKey);

  // SECRET 1: Hidden Rear Switch mounted on the BACK (-Z side) of the central pedestal
  const rearSwitchMat = bag.mat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.45,
      roughness: 0.2,
      metalness: 0.7,
    })
  );
  const rearHousing = new THREE.Mesh(
    bag.geo(new THREE.BoxGeometry(0.68, 0.44, 0.22)),
    doorFrameMat
  );
  rearHousing.position.set(0, 0.56, -1.32);
  root.add(rearHousing);

  const rearSwitch = new THREE.Mesh(bag.geo(new THREE.BoxGeometry(0.42, 0.22, 0.22)), rearSwitchMat);
  rearSwitch.position.set(0, 0.56, -1.42);
  rearSwitch.userData.secretAction = 'rearSwitch';
  root.add(rearSwitch);
  clickables.push(rearSwitch);

  // SECRET 2: Hanging Overhead Prism Lamp Fixture — clicking shifts room to UV mode!
  const lampGroup = new THREE.Group();
  lampGroup.position.set(0, 4.35, 0);
  const lampCord = new THREE.Mesh(bag.geo(new THREE.CylinderGeometry(0.03, 0.03, 3.2, 8)), brassMat);
  lampCord.position.y = 1.65;
  lampGroup.add(lampCord);

  const lampShade = new THREE.Mesh(bag.geo(new THREE.ConeGeometry(0.75, 0.52, 6, 1, true)), doorFrameMat);
  lampShade.position.y = 0.2;
  lampShade.material.side = THREE.DoubleSide;
  lampShade.userData.secretAction = 'lamp';
  lampGroup.add(lampShade);
  clickables.push(lampShade);

  const lampBulbMat = bag.mat(
    new THREE.MeshStandardMaterial({
      color: 0xffe4b5,
      emissive: 0xfbbf24,
      emissiveIntensity: 2.0,
      roughness: 0.1,
    })
  );
  const lampBulb = new THREE.Mesh(bag.geo(new THREE.SphereGeometry(0.28, 20, 20)), lampBulbMat);
  lampBulb.position.y = -0.02;
  lampBulb.userData.secretAction = 'lamp';
  lampGroup.add(lampBulb);
  clickables.push(lampBulb);
  root.add(lampGroup);

  // Invisible UV Floor Sigil (revealed only after toggling the lamp!)
  const uvTex = bag.tex(createUvSigilTexture(maxAnisotropy));
  const uvSigilMat = bag.mat(
    new THREE.MeshBasicMaterial({
      map: uvTex,
      transparent: true,
      opacity: 0.03, // barely perceptible hint before UV
      depthWrite: false,
    })
  );
  const uvSigil = new THREE.Mesh(bag.geo(new THREE.PlaneGeometry(1.75, 1.75)), uvSigilMat);
  uvSigil.rotation.x = -Math.PI / 2;
  uvSigil.position.set(2.55, 0.035, -1.3);
  uvSigil.userData.secretAction = 'uvSigil';
  root.add(uvSigil);
  clickables.push(uvSigil);

  let lock1 = false; // Rear switch
  let lock2 = false; // UV sigil
  let lock3 = false; // Hidden golden core under decoy
  let uvActive = false;
  let decoyTaps = 0;
  let decoyPopped = false;
  let decoyShake = 0;
  let moves = 0;
  let elapsedSolve = 0;
  let solved = false;
  let openAnim = 0;

  const updateHud = (statusKey: string) => {
    const count = (lock1 ? 1 : 0) + (lock2 ? 1 : 0) + (lock3 ? 1 : 0);
    callbacks.onHudUpdate({
      progressLabel: `${count} / 3`,
      progressRatio: count / 3,
      statusKey,
      uvActive,
    });
  };
  updateHud('impossibleIntro');

  const igniteLock = (index: number) => {
    const m = lockMats[index];
    m.color.setHex(0xfbbf24);
    m.emissive.setHex(0xfbbf24);
    m.emissiveIntensity = 2.6;
    soundEngine.reveal();
    chamber.burstParticles(_v1.set(-1.15 + index * 1.15, 5.1, -4.1), 0xfbbf24);
  };

  const checkAllUnlocked = () => {
    if (lock1 && lock2 && lock3 && !solved) {
      solved = true;
      soundEngine.victory();
      chamber.burstParticles(_v1.set(0, 2.4, -3.5), 0xfbbf24);
      window.setTimeout(() => callbacks.onSolved(elapsedSolve, moves, 0), 1150);
    }
  };

  const onPointerDown = (obj: THREE.Object3D) => {
    if (solved) return;
    const action = obj.userData.secretAction as string | undefined;
    if (!action) return;

    if (action === 'rearSwitch' && !lock1) {
      lock1 = true;
      moves += 1;
      callbacks.onMove(moves);
      rearSwitchMat.color.setHex(0x10b981);
      rearSwitchMat.emissive.setHex(0x10b981);
      rearSwitch.position.z = -1.35;
      igniteLock(0);
      updateHud('lockFound');
      checkAllUnlocked();
    } else if (action === 'lamp') {
      uvActive = !uvActive;
      moves += 1;
      callbacks.onMove(moves);
      soundEngine.uvShift();
      if (uvActive) {
        lampBulbMat.color.setHex(0xc084fc);
        lampBulbMat.emissive.setHex(0x9333ea);
        chamber.accentLight.color.setHex(0x9333ea);
        chamber.accentLight.intensity = 28;
        chamber.pillarStripMats.forEach((m) => {
          m.color.setHex(0xa855f7);
          m.emissive.setHex(0xa855f7);
        });
        if (!lock2) updateHud('uvRevealed');
      } else {
        lampBulbMat.color.setHex(0xffe4b5);
        lampBulbMat.emissive.setHex(0xfbbf24);
        chamber.accentLight.color.set(theme.accentHex);
        chamber.accentLight.intensity = 18;
      }
    } else if (action === 'uvSigil' && uvActive && !lock2) {
      lock2 = true;
      moves += 1;
      callbacks.onMove(moves);
      igniteLock(1);
      updateHud('lockFound');
      checkAllUnlocked();
    } else if (action === 'decoy' && !decoyPopped) {
      decoyTaps += 1;
      moves += 1;
      callbacks.onMove(moves);
      decoyShake = 0.38;
      soundEngine.decoyBonk(decoyTaps);
      if (decoyTaps === 1) {
        updateHud('decoyShake1');
      } else if (decoyTaps === 2) {
        updateHud('decoyShake2');
      } else if (decoyTaps >= 3) {
        decoyPopped = true;
        goldenKey.visible = true;
        chamber.burstParticles(_v1.set(0, 1.4, 0), 0xfbbf24);
        updateHud('decoyOpened');
      }
    } else if (action === 'goldenKey' && decoyPopped && !lock3) {
      lock3 = true;
      moves += 1;
      callbacks.onMove(moves);
      goldenKey.visible = false;
      igniteLock(2);
      updateHud('lockFound');
      checkAllUnlocked();
    }
  };

  const setHovered = (obj: THREE.Object3D | null) => {
    const action = obj?.userData?.secretAction;
    decoyCapMat.emissiveIntensity = action === 'decoy' && !decoyPopped ? 0.95 : 0.45;
    lampBulbMat.emissiveIntensity = action === 'lamp' ? 3.2 : 2.0;
    rearSwitchMat.emissiveIntensity = action === 'rearSwitch' && !lock1 ? 2.6 : 1.45;
  };

  const revealHint = (stepIndex: number) => {
    if (stepIndex === 0 && !lock1) {
      rearSwitchMat.emissiveIntensity = 3.2;
    } else if (stepIndex === 1 && !lock2) {
      lampBulbMat.emissiveIntensity = 3.6;
    }
    callbacks.onHintText(String(stepIndex));
  };

  const update = (dt: number, elapsed: number) => {
    if (!solved) elapsedSolve += dt;

    // Gentle sway on overhead lamp
    lampGroup.rotation.z = Math.sin(elapsed * 0.9) * 0.03;

    // UV sigil reveal animation
    const targetSigilOpacity = lock2 ? 0.92 : uvActive ? 0.95 : 0.03;
    uvSigilMat.opacity = damp(uvSigilMat.opacity, targetSigilOpacity, 6, dt);
    if (uvActive || lock2) {
      uvSigil.rotation.z = elapsed * 0.25;
    }

    // Decoy button shake / pop away
    if (decoyShake > 0) {
      decoyShake = Math.max(0, decoyShake - dt);
      decoyGroup.position.x = Math.sin(elapsed * 65) * 0.12 * (decoyShake / 0.38);
    } else {
      decoyGroup.position.x = 0;
    }

    if (decoyPopped) {
      decoyGroup.position.y = damp(decoyGroup.position.y, 2.35, 5, dt);
      decoyGroup.position.x = damp(decoyGroup.position.x, -1.65, 5, dt);
      decoyGroup.rotation.z = damp(decoyGroup.rotation.z, 0.85, 5, dt);
      goldenKey.rotation.y = elapsed * 2.5;
      goldenKey.position.y = 1.48 + Math.sin(elapsed * 3) * 0.1;
    }

    // Vault door slides open on solve
    if (solved) {
      openAnim = damp(openAnim, 1, 2.8, dt);
      doorL.position.x = -0.9 - openAnim * 1.45;
      doorR.position.x = 0.9 + openAnim * 1.45;
    }

    chamber.updateFx(dt, elapsed);
  };

  return {
    root,
    clickables,
    initialCamera: new THREE.Vector3(3.1, 3.35, 5.95),
    cameraTarget: new THREE.Vector3(0, 1.55, -0.7),
    minDistance: 3.6,
    maxDistance: 10.5,
    maxPolarAngle: Math.PI * 0.5,
    update,
    onPointerDown,
    setHovered,
    revealHint,
    dispose: () => bag.dispose(),
  };
}

export function buildPuzzleChamber(
  id: PuzzleId,
  theme: ThemeDef,
  maxAnisotropy: number,
  callbacks: SceneCallbacks
): PuzzleController {
  switch (id) {
    case 'triad-lock':
      return createConduitPuzzle(false, theme, maxAnisotropy, callbacks);
    case 'daily-cipher':
      return createConduitPuzzle(true, theme, maxAnisotropy, callbacks);
    case 'hidden-angle':
      return createHiddenAnglePuzzle(theme, maxAnisotropy, callbacks);
    case 'quantum-balance':
      return createQuantumBalancePuzzle(theme, maxAnisotropy, callbacks);
    case 'echo-matrix':
      return createEchoMatrixPuzzle(theme, maxAnisotropy, callbacks);
    case 'impossible-room':
      return createImpossibleRoomPuzzle(theme, maxAnisotropy, callbacks);
    default:
      return createConduitPuzzle(false, theme, maxAnisotropy, callbacks);
  }
}
