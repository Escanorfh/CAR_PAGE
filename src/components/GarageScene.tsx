import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

const GOLD = '#d4a541';
const MODEL_URL = '/assets/koenigsegg.glb';

const SLAB_W = 27;
const SLAB_D = 24;
const BAY_X = [-4.05, -1.35, 1.35, 4.05];
const BAY_HALF = 1.35;
const TOP_Z0 = -8.1;
const TOP_Z1 = -3.2;
const BOT_Z0 = 3.2;
const BOT_Z1 = 8.1;
const HERO_X = 1.35;
const HERO_Z = -5.65;

const ROUTE: [number, number][] = [
  [1.35, -5.65],
  [1.35, -3.3],
  [1.8, -0.8],
  [3.8, 0.8],
  [7.0, 1.05],
  [10.0, 1.5],
  [11.1, 3.6],
  [11.3, 6.6],
  [10.7, 8.8],
  [8.8, 9.55],
  [6.0, 9.6],
  [1.5, 9.6],
  [-3.5, 9.6],
  [-8.3, 9.6],
  [-10.8, 8.8],
  [-11.35, 6.3],
  [-11.4, 2.5],
  [-11.4, -1.5],
  [-11.35, -5.5],
  [-11.0, -8.6],
  [-9.6, -10.15],
  [-6.5, -10.15],
  [-3.0, -10.15],
  [0.2, -10.05],
  [1.15, -8.9],
  [1.35, -7.6],
];

export type GarageProgress = { current: number };
export type GaragePaint = { current: string };

/* ------------------------------------------------------------------ */
/*  Lot floor texture                                                  */
/* ------------------------------------------------------------------ */

function createLotTexture() {
  const W = 2048;
  const H = Math.round((W * SLAB_D) / SLAB_W);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const px = W / SLAB_W;
  const cx = (x: number) => (x / SLAB_W + 0.5) * W;
  const cz = (z: number) => (z / SLAB_D + 0.5) * H;

  ctx.fillStyle = '#13151c';
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(cx(0), cz(0), 0, cx(0), cz(0), W * 0.62);
  glow.addColorStop(0, 'rgba(72, 78, 96, 0.42)');
  glow.addColorStop(0.55, 'rgba(40, 44, 58, 0.16)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 16000; i++) {
    const gx = Math.random() * W;
    const gy = Math.random() * H;
    const s = 1 + Math.random() * 2.4;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.028)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(gx, gy, s, s);
  }

  const vignette = ctx.createRadialGradient(cx(0), cz(0), W * 0.26, cx(0), cz(0), W * 0.72);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);

  const line = (x1: number, z1: number, x2: number, z2: number, width: number, color: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width * px;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx(x1), cz(z1));
    ctx.lineTo(cx(x2), cz(z2));
    ctx.stroke();
  };

  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.lineWidth = 0.09 * px;
  ctx.strokeRect(cx(-13.1), cz(-11.6), (26.2 / SLAB_W) * W, (23.2 / SLAB_D) * H);

  const bayLine = 'rgba(218, 224, 236, 0.5)';
  const bayWidth = 0.075;
  const bounds = [-5.4, -2.7, 0, 2.7, 5.4];
  bounds.forEach((bx) => {
    line(bx, TOP_Z0, bx, TOP_Z1, bayWidth, bayLine);
    line(bx, BOT_Z0, bx, BOT_Z1, bayWidth, bayLine);
  });
  line(bounds[0], TOP_Z0, bounds[4], TOP_Z0, bayWidth, bayLine);
  line(bounds[0], BOT_Z1, bounds[4], BOT_Z1, bayWidth, bayLine);

  bounds.forEach((bx) => {
    line(bx, TOP_Z1, bx, TOP_Z1 + 0.5, bayWidth * 0.85, 'rgba(218,224,236,0.22)');
    line(bx, BOT_Z0, bx, BOT_Z0 - 0.5, bayWidth * 0.85, 'rgba(218,224,236,0.22)');
  });

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 25px Arial, sans-serif';
  ctx.fillStyle = 'rgba(228, 234, 244, 0.34)';
  BAY_X.forEach((bx, i) => {
    ctx.fillText(String(5 + i).padStart(2, '0'), cx(bx), cz(TOP_Z0 + 0.58));
    ctx.fillText(String(1 + i).padStart(2, '0'), cx(bx), cz(BOT_Z1 - 0.58));
  });

  const hx0 = HERO_X - BAY_HALF;
  const hx1 = HERO_X + BAY_HALF;
  ctx.save();
  ctx.shadowColor = 'rgba(212, 165, 65, 0.85)';
  ctx.shadowBlur = 24;
  line(hx0, TOP_Z0, hx0, TOP_Z1, 0.095, 'rgba(212, 165, 65, 0.95)');
  line(hx1, TOP_Z0, hx1, TOP_Z1, 0.095, 'rgba(212, 165, 65, 0.95)');
  line(hx0, TOP_Z0, hx1, TOP_Z0, 0.095, 'rgba(212, 165, 65, 0.95)');
  ctx.restore();
  line(hx0, TOP_Z1, hx0, TOP_Z1 - 0.7, 0.105, 'rgba(232, 197, 109, 1)');
  line(hx1, TOP_Z1, hx1, TOP_Z1 - 0.7, 0.105, 'rgba(232, 197, 109, 1)');
  ctx.fillStyle = 'rgba(212, 165, 65, 0.62)';
  ctx.font = '600 19px Arial, sans-serif';
  ctx.fillText('07 · RESERVED', cx(HERO_X), cz(TOP_Z0 + 0.58));

  const dashColor = 'rgba(222, 228, 238, 0.26)';
  for (let x = -8.5; x < 8.5; x += 1.6) {
    line(x, 0, Math.min(x + 0.95, 8.5), 0, 0.065, dashColor);
  }

  ctx.save();
  ctx.shadowColor = 'rgba(212, 165, 65, 0.5)';
  ctx.shadowBlur = 12;
  ctx.fillStyle = 'rgba(212, 165, 65, 0.62)';
  ctx.font = '700 22px Arial, sans-serif';
  ctx.fillText('ENTRY', cx(-8.7), cz(1.45));
  line(-6.8, 1.45, -5.2, 1.45, 0.07, 'rgba(212, 165, 65, 0.55)');
  line(-5.2, 1.45, -5.62, 1.18, 0.07, 'rgba(212, 165, 65, 0.55)');
  line(-5.2, 1.45, -5.62, 1.72, 0.07, 'rgba(212, 165, 65, 0.55)');
  ctx.restore();

  const chevron = (x: number, z: number, dx: number, dz: number, color: string) => {
    ctx.save();
    ctx.translate(cx(x), cz(z));
    ctx.rotate(Math.atan2(dz, dx));
    ctx.strokeStyle = color;
    ctx.lineWidth = 0.08 * px;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-0.3 * px, -0.34 * px);
    ctx.lineTo(0.22 * px, 0);
    ctx.lineTo(-0.3 * px, 0.34 * px);
    ctx.stroke();
    ctx.restore();
  };
  const chev = 'rgba(224, 230, 240, 0.2)';
  chevron(11.25, 4.9, 0.04, 1, chev);
  chevron(2.2, 9.6, -1, 0, chev);
  chevron(-5.2, 9.6, -1, 0, chev);
  chevron(-11.4, -2.2, 0, -1, chev);
  chevron(-5.0, -10.15, 1, 0, chev);
  chevron(7.4, 1.1, 1, 0.1, chev);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/* ------------------------------------------------------------------ */
/*  Lot                                                                */
/* ------------------------------------------------------------------ */

function Lot({ progressRef }: { progressRef: GarageProgress }) {
  const texture = useMemo(() => createLotTexture(), []);
  const groupRef = useRef<THREE.Group>(null);

  useEffect(() => () => texture.dispose(), [texture]);

  useFrame(() => {
    const fade = 1 - THREE.MathUtils.smoothstep(progressRef.current, 0.875, 0.912);
    const g = groupRef.current;
    if (!g) return;
    g.visible = fade > 0.015;
    g.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      const mat = mesh.material as THREE.Material | undefined;
      if (!mat) return;
      mat.transparent = fade < 0.995;
      mat.opacity = fade;
    });
  });

  return (
    <group ref={groupRef}>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.002, 0]} receiveShadow>
        <planeGeometry args={[SLAB_W, SLAB_D]} />
        <meshStandardMaterial map={texture} roughness={0.6} metalness={0.32} envMapIntensity={0.9} />
      </mesh>

      <mesh position={[0, -0.5, 0]}>
        <boxGeometry args={[SLAB_W, 1, SLAB_D]} />
        <meshStandardMaterial color="#10131b" roughness={0.85} metalness={0.2} />
      </mesh>

      <mesh rotation-x={-Math.PI / 2} position={[0, -1.02, 0]}>
        <circleGeometry args={[120, 48]} />
        <meshStandardMaterial color="#05060a" roughness={1} metalness={0} />
      </mesh>

      {BAY_X.map((bx) => (
        <group key={bx}>
          {bx !== HERO_X && (
            <mesh position={[bx, 0.05, TOP_Z0 + 0.26]} castShadow receiveShadow>
              <boxGeometry args={[1.9, 0.1, 0.18]} />
              <meshStandardMaterial color="#222632" roughness={0.85} metalness={0.15} />
            </mesh>
          )}
          <mesh position={[bx, 0.05, BOT_Z1 - 0.26]} castShadow receiveShadow>
            <boxGeometry args={[1.9, 0.1, 0.18]} />
            <meshStandardMaterial color="#222632" roughness={0.85} metalness={0.15} />
          </mesh>
        </group>
      ))}

      <group position={[8.3, 0, -2.7]}>
        <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.28, 0.32, 0.06, 24]} />
          <meshStandardMaterial color="#15171f" roughness={0.7} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.52, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.16, 0.96, 24]} />
          <meshStandardMaterial color="#191c26" roughness={0.5} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.93, 0]}>
          <cylinderGeometry args={[0.145, 0.145, 0.07, 24]} />
          <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={1.4} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Showroom                                                           */
/* ------------------------------------------------------------------ */

function createGlowTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(212,165,65,0.5)');
  g.addColorStop(0.45, 'rgba(212,165,65,0.16)');
  g.addColorStop(1, 'rgba(212,165,65,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Showroom({ progressRef }: { progressRef: GarageProgress }) {
  const groupRef = useRef<THREE.Group>(null);
  const discRef = useRef<THREE.MeshStandardMaterial>(null);
  const ringRef = useRef<THREE.MeshBasicMaterial>(null);
  const innerRef = useRef<THREE.MeshBasicMaterial>(null);
  const glowRef = useRef<THREE.MeshBasicMaterial>(null);
  const glowTexture = useMemo(() => createGlowTexture(), []);

  useEffect(() => () => glowTexture.dispose(), [glowTexture]);

  useFrame(() => {
    const fade = THREE.MathUtils.smoothstep(progressRef.current, 0.878, 0.915);
    const g = groupRef.current;
    if (!g) return;
    g.visible = fade > 0.01;
    if (discRef.current) discRef.current.opacity = fade;
    if (ringRef.current) ringRef.current.opacity = fade * 0.9;
    if (innerRef.current) innerRef.current.opacity = fade * 0.32;
    if (glowRef.current) glowRef.current.opacity = fade * 0.9;
  });

  return (
    <group ref={groupRef} position={[HERO_X, 0, HERO_Z]} visible={false}>
      <mesh rotation-x={-Math.PI / 2} position-y={0.004} receiveShadow>
        <circleGeometry args={[4.9, 72]} />
        <meshStandardMaterial ref={discRef} color="#0a0c12" metalness={0.7} roughness={0.3} envMapIntensity={1} transparent opacity={0} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.012}>
        <ringGeometry args={[4.74, 4.82, 96]} />
        <meshBasicMaterial ref={ringRef} color={GOLD} toneMapped={false} transparent opacity={0} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.011}>
        <ringGeometry args={[3.1, 3.12, 96]} />
        <meshBasicMaterial ref={innerRef} color={GOLD} transparent opacity={0} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.02}>
        <planeGeometry args={[12, 12]} />
        <meshBasicMaterial
          ref={glowRef}
          map={glowTexture}
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <pointLight position={[0, 0.5, 0]} intensity={6} distance={9} decay={2} color={GOLD} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Lights                                                             */
/* ------------------------------------------------------------------ */

function Lights() {
  return (
    <>
      <ambientLight intensity={0.5} color="#b9c6e2" />
      <hemisphereLight args={['#3a4459', '#0b0c12', 0.9]} />

      <directionalLight
        castShadow
        position={[5, 17, 8]}
        intensity={3.4}
        color="#fff2d8"
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={26}
        shadow-camera-bottom={-26}
        shadow-camera-near={1}
        shadow-camera-far={90}
      />

      <directionalLight position={[-12, 8, -8]} intensity={0.9} color="#8ea3c9" />
      <directionalLight position={[14, 6, 13]} intensity={0.85} color="#ffd9a8" />

      <spotLight
        position={[-11, 9, 5]}
        angle={0.75}
        penumbra={0.95}
        intensity={230}
        distance={52}
        decay={1.7}
        color={GOLD}
      />

      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={5} color="#fff3dd" position={[0, 7, 0]} rotation-x={Math.PI / 2} scale={[14, 1.6, 1]} />
        <Lightformer form="rect" intensity={3.2} color={GOLD} position={[11, 3, -6]} rotation-y={-Math.PI / 2} scale={[12, 0.8, 1]} />
        <Lightformer form="rect" intensity={2.2} color="#8aa2c8" position={[-11, 4, 8]} rotation-y={Math.PI / 2} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#ffffff" position={[0, 2, -12]} scale={[14, 0.5, 1]} />
      </Environment>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Koenigsegg                                                         */
/* ------------------------------------------------------------------ */

const X_AXIS = new THREE.Vector3(1, 0, 0);
const Z_AXIS = new THREE.Vector3(0, 0, -1);

function buildCarMaterial(name: string) {
  switch (name) {
    case 'Car Texture':
      return new THREE.MeshPhysicalMaterial({
        color: 0x1c1812,
        metalness: 0.78,
        roughness: 0.18,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        envMapIntensity: 1.7,
        side: THREE.DoubleSide,
      });
    case 'Window Glass':
      return new THREE.MeshPhysicalMaterial({
        color: 0x0a0d12,
        metalness: 0.6,
        roughness: 0.06,
        clearcoat: 1,
        transparent: true,
        opacity: 0.82,
        envMapIntensity: 2,
        side: THREE.DoubleSide,
      });
    case 'Rear Lights':
      return new THREE.MeshStandardMaterial({
        color: 0x2a0503,
        emissive: 0xff2a12,
        emissiveIntensity: 2.6,
        roughness: 0.4,
        metalness: 0.2,
        toneMapped: false,
        side: THREE.DoubleSide,
      });
    default:
      return new THREE.MeshPhysicalMaterial({
        color: 0x0c0c0f,
        metalness: 0.55,
        roughness: 0.3,
        clearcoat: 0.9,
        clearcoatRoughness: 0.12,
        envMapIntensity: 1.3,
        side: THREE.DoubleSide,
      });
  }
}

function useCar() {
  const gltf = useGLTF(MODEL_URL);
  return useMemo(() => {
    const root = gltf.scene.clone(true);
    const cache = new Map<string, THREE.Material>();
    const paintMats: THREE.MeshPhysicalMaterial[] = [];
    const glassMats: THREE.MeshPhysicalMaterial[] = [];

    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      const src = mesh.material as THREE.Material;
      const key = src?.name || 'default';
      if (!cache.has(key)) {
        const mat = buildCarMaterial(key);
        cache.set(key, mat);
        if (key === 'Car Texture') paintMats.push(mat as THREE.MeshPhysicalMaterial);
        if (key === 'Window Glass') glassMats.push(mat as THREE.MeshPhysicalMaterial);
      }
      mesh.material = cache.get(key)!;
    });

    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const scale = 4.58 / size.z;
    root.scale.setScalar(scale);
    root.updateMatrixWorld(true);
    const box2 = new THREE.Box3().setFromObject(root);
    const center = box2.getCenter(new THREE.Vector3());
    root.position.set(-center.x, -box2.min.y, -center.z);

    return {
      root,
      fl: root.getObjectByName('FL'),
      fr: root.getObjectByName('FR'),
      rl: root.getObjectByName('RL'),
      rr: root.getObjectByName('RR'),
      paintMats,
      glassMats,
    };
  }, [gltf]);
}

type CarProps = {
  progressRef: GarageProgress;
  paintRef: GaragePaint;
  onOccupied?: (occupied: boolean) => void;
  onLoaded?: () => void;
};

function Car({ progressRef, paintRef, onOccupied, onLoaded }: CarProps) {
  const { root, fl, fr, rl, rr, paintMats, glassMats } = useCar();
  const groupRef = useRef<THREE.Group>(null);
  const spotRef = useRef<THREE.SpotLight>(null);
  const targetRef = useRef<THREE.Object3D>(null);

  const curve = useMemo(
    () => new THREE.CatmullRomCurve3(ROUTE.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal', 0.5),
    [],
  );
  const length = useMemo(() => curve.getLength(), [curve]);

  const state = useRef({ u: 0, spin: 0, yaw: 0, steer: 0, occupied: true, loaded: false });
  const clock = useRef(0);
  const lastPaint = useRef('');
  const targetColor = useMemo(() => new THREE.Color(), []);
  const tmp = useMemo(
    () => ({
      pos: new THREE.Vector3(),
      tan: new THREE.Vector3(),
      spinQ: new THREE.Quaternion(),
      steerQ: new THREE.Quaternion(),
    }),
    [],
  );

  useEffect(() => {
    if (spotRef.current && targetRef.current) spotRef.current.target = targetRef.current;
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const p = THREE.MathUtils.clamp(progressRef.current, 0, 1);
    const s = state.current;
    clock.current += dt;
    const t = clock.current;

    // Scroll-driven route during intro + overview, then parked in the bay.
    let u = 0;
    if (p > 0.14 && p < 0.3) u = THREE.MathUtils.smoothstep(p, 0.14, 0.3);
    const du = u - s.u;
    s.spin += (du * length) / 0.345;
    s.u = u;

    const sway = THREE.MathUtils.smoothstep(p, 0.33, 0.4) * (1 - THREE.MathUtils.smoothstep(p, 0.57, 0.63));
    const swayYaw = Math.sin(t * 0.9) * 0.42 * sway;
    const turn = Math.sin(THREE.MathUtils.smoothstep(p, 0.795, 0.94) * Math.PI) * 1.15;

    tmp.pos.copy(curve.getPointAt(u % 1));
    if (sway > 0.001) {
      tmp.pos.x += Math.sin(t * 0.55) * 0.2 * sway;
      tmp.pos.z += (Math.cos(t * 0.55) - 1) * 0.18 * sway;
    }
    tmp.tan.copy(curve.getTangentAt(u % 1));

    const baseYaw = Math.atan2(tmp.tan.x, tmp.tan.z);
    let dyaw = baseYaw + swayYaw + turn - s.yaw;
    dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw));
    const yawRate = dt > 0 ? dyaw / dt : 0;
    s.yaw += dyaw * Math.min(1, dt * 7);

    const steerTarget = THREE.MathUtils.clamp(yawRate * 0.18 + swayYaw * 1.1, -0.55, 0.55);
    s.steer = THREE.MathUtils.lerp(s.steer, steerTarget, Math.min(1, dt * 5));

    const g = groupRef.current;
    if (g) {
      g.position.set(tmp.pos.x, 0.02, tmp.pos.z);
      g.rotation.y = s.yaw;
      g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, -yawRate * 0.012, Math.min(1, dt * 4));
    }

    tmp.spinQ.setFromAxisAngle(X_AXIS, s.spin);
    tmp.steerQ.setFromAxisAngle(Z_AXIS, s.steer);
    if (fl) fl.quaternion.copy(tmp.steerQ).multiply(tmp.spinQ);
    if (fr) fr.quaternion.copy(tmp.steerQ).multiply(tmp.spinQ);
    if (rl) rl.quaternion.copy(tmp.spinQ);
    if (rr) rr.quaternion.copy(tmp.spinQ);

    // paint
    if (paintRef.current !== lastPaint.current) {
      lastPaint.current = paintRef.current;
      targetColor.set(paintRef.current);
    }
    const colorK = 1 - Math.exp(-dt * 4.5);
    paintMats.forEach((m) => m.color.lerp(targetColor, colorK));

    // clear the glass while the camera is inside the cabin
    const inside = THREE.MathUtils.smoothstep(p, 0.68, 0.76) * (1 - THREE.MathUtils.smoothstep(p, 0.802, 0.826));
    glassMats.forEach((m) => {
      m.opacity = THREE.MathUtils.lerp(0.82, 0.16, inside);
    });

    const occupied =
      tmp.pos.x > HERO_X - BAY_HALF - 0.1 &&
      tmp.pos.x < HERO_X + BAY_HALF + 0.1 &&
      tmp.pos.z > TOP_Z0 - 0.3 &&
      tmp.pos.z < TOP_Z1 + 0.1;
    if (occupied !== s.occupied) {
      s.occupied = occupied;
      onOccupied?.(occupied);
    }
    if (!s.loaded) {
      s.loaded = true;
      onLoaded?.();
    }
  });

  return (
    <group ref={groupRef} position={[HERO_X, 0.02, HERO_Z]}>
      <primitive object={root} />

      <object3D ref={targetRef} position={[0, 0.32, 10.5]} />
      <spotLight
        ref={spotRef}
        position={[0, 0.68, 2.15]}
        angle={0.42}
        penumbra={1}
        intensity={11}
        distance={16}
        decay={1.7}
        color="#ffe8c2"
      />
      <pointLight position={[0, 0.6, -2.3]} intensity={2.4} distance={4.6} decay={2} color="#ff2a12" />
    </group>
  );
}

useGLTF.preload(MODEL_URL);

/* ------------------------------------------------------------------ */
/*  Camera rig                                                         */
/* ------------------------------------------------------------------ */

const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const CAM_KEYS: { p: number; pos: THREE.Vector3; tgt: THREE.Vector3; fov: number }[] = [
  { p: 0.0, pos: v3(5.4, 3.6, 4.6), tgt: v3(1.2, 0.85, -4.9), fov: 34 },
  { p: 0.08, pos: v3(2.2, 7.4, 10.4), tgt: v3(1.5, 0.6, -3.2), fov: 33 },
  { p: 0.16, pos: v3(-28.9, 28.2, 35.5), tgt: v3(0.5, 0.2, 0.2), fov: 32 },
  { p: 0.28, pos: v3(-29.8, 28.6, 34.2), tgt: v3(0.4, 0.25, 0.3), fov: 32 },
  { p: 0.34, pos: v3(-27.0, 26.4, 36.6), tgt: v3(0.4, 0.3, 0.4), fov: 32 },
  { p: 0.37, pos: v3(-6.0, 7.5, 12.5), tgt: v3(1.5, 0.5, -3.2), fov: 31 },
  { p: 0.4, pos: v3(6.0, 2.2, 3.9), tgt: v3(1.35, 0.62, -5.4), fov: 30 },
  { p: 0.5, pos: v3(2.2, 2.3, 4.4), tgt: v3(1.35, 0.62, -5.5), fov: 30 },
  { p: 0.58, pos: v3(-2.6, 2.2, 3.9), tgt: v3(1.35, 0.62, -5.6), fov: 30 },
  { p: 0.64, pos: v3(-3.0, 2.0, 3.4), tgt: v3(1.35, 0.62, -5.65), fov: 30 },
  { p: 0.7, pos: v3(0.2, 1.35, 0.4), tgt: v3(1.35, 0.8, -5.2), fov: 34 },
  { p: 0.75, pos: v3(1.35, 1.35, -1.9), tgt: v3(1.35, 0.7, -5.2), fov: 42 },
  { p: 0.79, pos: v3(1.35, 1.12, -3.62), tgt: v3(1.35, 0.68, -6.2), fov: 46 },
  { p: 0.82, pos: v3(1.35, 1.15, -2.6), tgt: v3(1.35, 0.5, 1.2), fov: 46 },
  { p: 0.86, pos: v3(2.8, 1.7, 2.6), tgt: v3(1.35, 0.6, -4.9), fov: 34 },
  { p: 0.93, pos: v3(5.6, 2.4, 5.4), tgt: v3(1.35, 0.62, -5.65), fov: 30 },
  { p: 1.0, pos: v3(5.6, 2.4, 5.4), tgt: v3(1.35, 0.62, -5.65), fov: 30 },
];

function CameraRig({ progressRef, interactive }: { progressRef: GarageProgress; interactive: boolean }) {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const size = useThree((state) => state.size);
  const desiredPos = useMemo(() => new THREE.Vector3(), []);
  const desiredTgt = useMemo(() => new THREE.Vector3().copy(CAM_KEYS[0].tgt), []);
  const lookAt = useMemo(() => new THREE.Vector3().copy(CAM_KEYS[0].tgt), []);

  useEffect(() => {
    camera.near = 0.05;
    camera.far = 320;
    camera.updateProjectionMatrix();
  }, [camera]);

  useFrame((_, delta) => {
    if (interactive) return;
    const p = THREE.MathUtils.clamp(progressRef.current, 0, 1);
    let i = 0;
    while (i < CAM_KEYS.length - 2 && p > CAM_KEYS[i + 1].p) i++;
    const a = CAM_KEYS[i];
    const b = CAM_KEYS[i + 1];
    const raw = (p - a.p) / Math.max(1e-5, b.p - a.p);
    const t = THREE.MathUtils.smoothstep(THREE.MathUtils.clamp(raw, 0, 1), 0, 1);

    desiredPos.lerpVectors(a.pos, b.pos, t);
    desiredTgt.lerpVectors(a.tgt, b.tgt, t);

    const aspect = size.width / Math.max(1, size.height);
    const fovScale = aspect < 0.75 ? 1.8 : aspect < 1.15 ? 1.18 : 1;
    const fov = Math.min(74, THREE.MathUtils.lerp(a.fov, b.fov, t) * fovScale);

    const k = 1 - Math.exp(-delta * 16);
    camera.position.lerp(desiredPos, k);
    lookAt.lerp(desiredTgt, k);
    camera.lookAt(lookAt);

    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}

/* ------------------------------------------------------------------ */
/*  Canvas                                                             */
/* ------------------------------------------------------------------ */

export function GarageCanvas({
  progressRef,
  paintRef,
  interactive,
  onOccupied,
  onLoaded,
}: {
  progressRef: GarageProgress;
  paintRef: GaragePaint;
  interactive: boolean;
  onOccupied?: (occupied: boolean) => void;
  onLoaded?: () => void;
}) {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [5.4, 3.6, 4.6], fov: 34, near: 0.05, far: 320 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.2;
      }}
    >
      <fog attach="fog" args={['#0a0c12', 62, 150]} />
      <CameraRig progressRef={progressRef} interactive={interactive} />
      <Suspense fallback={null}>
        <Car progressRef={progressRef} paintRef={paintRef} onOccupied={onOccupied} onLoaded={onLoaded} />
      </Suspense>
      <Lot progressRef={progressRef} />
      <Showroom progressRef={progressRef} />
      <Lights />
      {interactive && (
        <OrbitControls
          makeDefault
          target={[HERO_X, 0.62, HERO_Z]}
          enablePan={false}
          enableZoom={false}
          enableDamping
          dampingFactor={0.08}
          autoRotate
          autoRotateSpeed={0.45}
          minDistance={5}
          maxDistance={16}
          minPolarAngle={0.35}
          maxPolarAngle={1.45}
        />
      )}
    </Canvas>
  );
}
