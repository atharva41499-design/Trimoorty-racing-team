import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecUp = new THREE.Vector3(0, 1, 0);
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _euler = new THREE.Euler();

export type AppRoute = 'home' | 'milestones' | 'records' | 'programs' | 'about' | 'contact';

const ROUTE_CAMERA_OFFSET: Record<AppRoute, { u: number; lateral: number; elevation: number }> = {
  home: { u: 0.04, lateral: 0, elevation: 3.1 },
  milestones: { u: 0.2, lateral: -1.4, elevation: 2.8 },
  records: { u: 0.34, lateral: 1.5, elevation: 3.8 },
  programs: { u: 0.48, lateral: -1.0, elevation: 2.4 },
  about: { u: 0.6, lateral: 1.1, elevation: 4.1 },
  contact: { u: 0.72, lateral: 0, elevation: 2.9 },
};

interface ThreeSpeedSceneProps {
  activeRoute?: AppRoute;
}

export function ThreeSpeedScene({ activeRoute = 'home' }: ThreeSpeedSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const routeRef = useRef<AppRoute>(activeRoute);

  useEffect(() => {
    routeRef.current = activeRoute;
  }, [activeRoute]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = false;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050507);
    scene.fog = new THREE.FogExp2(0x050507, 0.022);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(56, width / height, 0.1, 180);

    // 3-point lighting + dynamic apex red accent
    const hemiLight = new THREE.HemisphereLight(0xcbd5e1, 0x18080a, 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1e6, 2.2);
    keyLight.position.set(14, 22, 18);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd91e2a, 2.8);
    rimLight.position.set(-16, 8, -12);
    scene.add(rimLight);

    const runnerLight = new THREE.PointLight(0xd91e2a, 14, 28, 1.6);
    scene.add(runnerLight);

    // 3D Racing Track Spline extending deep into Z
    const splinePoints: THREE.Vector3[] = [];
    const totalPoints = 24;
    for (let i = 0; i < totalPoints; i++) {
      const t = i / (totalPoints - 1);
      const z = 12 - t * 140;
      const x = Math.sin(t * Math.PI * 3.2) * 7.5 + Math.cos(t * Math.PI * 1.4) * 2.5;
      const y = -2.8 + Math.cos(t * Math.PI * 2.4) * 1.4;
      splinePoints.push(new THREE.Vector3(x, y, z));
    }
    const trackCurve = new THREE.CatmullRomCurve3(splinePoints);

    // Central brushed carbon-titanium spine
    const trackGeo = new THREE.TubeGeometry(trackCurve, 220, 0.55, 8, false);
    const trackMat = new THREE.MeshStandardMaterial({
      color: 0x16161c,
      metalness: 0.88,
      roughness: 0.28,
    });
    const trackMesh = new THREE.Mesh(trackGeo, trackMat);
    scene.add(trackMesh);

    // Offset left & right glowing apex rails
    const leftPoints: THREE.Vector3[] = [];
    const rightPoints: THREE.Vector3[] = [];
    const railSamples = 80;
    for (let i = 0; i <= railSamples; i++) {
      const u = i / railSamples;
      const pt = trackCurve.getPointAt(u);
      const tan = trackCurve.getTangentAt(u);
      const side = new THREE.Vector3().crossVectors(tan, _vecUp).normalize();
      leftPoints.push(pt.clone().addScaledVector(side, -3.2).add(new THREE.Vector3(0, 0.15, 0)));
      rightPoints.push(pt.clone().addScaledVector(side, 3.2).add(new THREE.Vector3(0, 0.15, 0)));
    }

    const leftRailGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(leftPoints), 180, 0.045, 6, false);
    const rightRailGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rightPoints), 180, 0.045, 6, false);
    const redRailMat = new THREE.MeshStandardMaterial({
      color: 0xd91e2a,
      emissive: 0xd91e2a,
      emissiveIntensity: 2.2,
      metalness: 0.5,
      roughness: 0.2,
    });
    const silverRailMat = new THREE.MeshStandardMaterial({
      color: 0xa1a1aa,
      emissive: 0x52525b,
      emissiveIntensity: 0.65,
      metalness: 0.92,
      roughness: 0.18,
    });
    const leftRailMesh = new THREE.Mesh(leftRailGeo, redRailMat);
    const rightRailMesh = new THREE.Mesh(rightRailGeo, silverRailMat);
    scene.add(leftRailMesh, rightRailMesh);

    // Instanced 3D Aero Apex Gantry Arches along the spline
    const gateCount = 44;
    const gateGeo = new THREE.TorusGeometry(4.4, 0.032, 6, 36, Math.PI * 1.15);
    const gateMat = new THREE.MeshStandardMaterial({
      color: 0x27272f,
      metalness: 0.9,
      roughness: 0.22,
    });
    const gateInstanced = new THREE.InstancedMesh(gateGeo, gateMat, gateCount);
    for (let i = 0; i < gateCount; i++) {
      const u = i / (gateCount - 1);
      const pos = trackCurve.getPointAt(u);
      const tan = trackCurve.getTangentAt(u);
      _vecA.copy(pos).add(tan);
      _mat4.lookAt(pos, _vecA, _vecUp);
      _quat.setFromRotationMatrix(_mat4);
      _euler.setFromQuaternion(_quat);
      _euler.z += -0.1;
      _quat.setFromEuler(_euler);
      const s = 0.92 + (i % 3) * 0.08;
      _scale.set(s, s, s);
      _mat4.compose(pos, _quat, _scale);
      gateInstanced.setMatrixAt(i, _mat4);
    }
    gateInstanced.instanceMatrix.needsUpdate = true;
    gateInstanced.computeBoundingSphere();
    scene.add(gateInstanced);

    // Ground telemetry grid
    const gridHelper = new THREE.GridHelper(220, 88, 0x2a1014, 0x141418);
    gridHelper.position.set(0, -4.4, -55);
    scene.add(gridHelper);

    // High-speed 3D wind-tunnel streaks (InstancedMesh)
    const streakCount = 180;
    const streakGeo = new THREE.BoxGeometry(0.035, 0.035, 2.8);
    const streakMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.55,
    });
    const streakMesh = new THREE.InstancedMesh(streakGeo, streakMat, streakCount);
    streakMesh.frustumCulled = false;

    const streakData = Array.from({ length: streakCount }, (_, i) => {
      const angle = (i * 2.39996) % (Math.PI * 2);
      const radius = 3.2 + (i % 13) * 0.95;
      return {
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius * 0.55 + 0.5,
        z: 10 - (i / streakCount) * 125,
        speed: 14 + (i % 7) * 4.5,
        len: 0.6 + (i % 5) * 0.35,
      };
    });

    const crimsonColor = new THREE.Color(0xd91e2a);
    const silverColor = new THREE.Color(0xd4d4d8);
    for (let i = 0; i < streakCount; i++) {
      streakMesh.setColorAt(i, i % 3 === 0 ? crimsonColor : silverColor);
    }
    if (streakMesh.instanceColor) streakMesh.instanceColor.needsUpdate = true;
    scene.add(streakMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Scroll + Pointer tracking state
    let scrollProgress = 0;
    let targetScrollProgress = 0;
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    let pointerX = 0;
    let pointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;

    const updateScrollTarget = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const currentY = window.scrollY;
      scrollVelocity = Math.min(Math.abs(currentY - lastScrollY) * 0.08, 12);
      lastScrollY = currentY;
      targetScrollProgress = THREE.MathUtils.clamp(currentY / maxScroll, 0, 1);
    };
    updateScrollTarget();

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('scroll', updateScrollTarget, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function updateScene(delta: number, elapsed: number) {
      scrollProgress = THREE.MathUtils.damp(scrollProgress, targetScrollProgress, 4.5, delta);
      scrollVelocity = THREE.MathUtils.damp(scrollVelocity, 0, 3.8, delta);
      smoothPointerX = THREE.MathUtils.damp(smoothPointerX, pointerX, 4.0, delta);
      smoothPointerY = THREE.MathUtils.damp(smoothPointerY, pointerY, 4.0, delta);

      const u = THREE.MathUtils.clamp(0.04 + scrollProgress * 0.72, 0.02, 0.88);
      const lookU = THREE.MathUtils.clamp(u + 0.08, 0.05, 0.98);

      trackCurve.getPointAt(u, _vecA);
      trackCurve.getPointAt(lookU, _vecB);

      camera.position.set(
        _vecA.x + smoothPointerX * 1.35,
        _vecA.y + 3.2 - smoothPointerY * 0.75,
        _vecA.z + 2.5
      );
      camera.lookAt(_vecB.x + smoothPointerX * 0.5, _vecB.y + 0.6, _vecB.z);

      // Subtle cornering bank from curve lateral offset
      const lateralSlope = (_vecB.x - _vecA.x) * 0.032;
      camera.rotation.z += -lateralSlope - smoothPointerX * 0.025;

      // Runner light glides ahead along track spline
      const lightU = (u + ((elapsed * 0.09) % 0.25)) % 0.96;
      trackCurve.getPointAt(lightU, runnerLight.position);
      runnerLight.position.y += 1.4;

      // Advance aerodynamic streaks
      const speedBoost = 1 + scrollVelocity * 0.65;
      for (let i = 0; i < streakCount; i++) {
        const s = streakData[i];
        s.z += delta * s.speed * speedBoost;
        if (s.z > camera.position.z + 4) {
          s.z = camera.position.z - 115 - (i % 15);
        }
        _vecA.set(s.x, s.y, s.z);
        _quat.identity();
        _scale.set(1, 1, s.len * (1 + scrollVelocity * 0.22));
        _mat4.compose(_vecA, _quat, _scale);
        streakMesh.setMatrixAt(i, _mat4);
      }
      streakMesh.instanceMatrix.needsUpdate = true;
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      updateScene(delta, elapsed);
      renderer.render(scene, camera);

      if (prefersReduced) return;
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('scroll', updateScrollTarget);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);

      trackGeo.dispose();
      trackMat.dispose();
      leftRailGeo.dispose();
      rightRailGeo.dispose();
      redRailMat.dispose();
      silverRailMat.dispose();
      gateGeo.dispose();
      gateMat.dispose();
      gridHelper.dispose();
      streakGeo.dispose();
      streakMat.dispose();
      envTexture.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050507]"
    />
  );
}
