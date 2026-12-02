import * as THREE from 'three';

/**
 * A slowly rotating network globe: nodes are agents and tools, links are allowed
 * paths, packets are tool calls. When a packet arrives, its node flashes like a
 * receipt being issued.
 */
export function mountNetwork(canvas: HTMLCanvasElement, opts: { still: boolean }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0c111b, 9, 22);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0, 15);

  // Soft round sprite so points read as dots, not squares
  const dot = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0.9)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();

  const globe = new THREE.Group();
  scene.add(globe);

  // --- Nodes on a jittered Fibonacci sphere ---
  const N = 120;
  const R = 4.7;
  const pos: THREE.Vector3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = golden * i;
    const jitter = 1 + (rand() - 0.5) * 0.12;
    pos.push(new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r).multiplyScalar(R * jitter));
  }

  const base = new THREE.Color(0x7483a3);
  const hot = new THREE.Color(0x9db0ff);
  const ok = new THREE.Color(0x34c38f);

  const nodeGeo = new THREE.BufferGeometry().setFromPoints(pos);
  const nodeColors = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) base.toArray(nodeColors, i * 3);
  nodeGeo.setAttribute('color', new THREE.BufferAttribute(nodeColors, 3));
  const nodeMat = new THREE.PointsMaterial({ size: 0.22, map: dot, vertexColors: true, sizeAttenuation: true, transparent: true, opacity: 1, depthWrite: false });
  globe.add(new THREE.Points(nodeGeo, nodeMat));

  // --- Links: each node to its 3 nearest neighbours ---
  const edges: [number, number][] = [];
  const seen = new Set<string>();
  for (let i = 0; i < N; i++) {
    const near = pos
      .map((p, j) => ({ j, d: p.distanceToSquared(pos[i]) }))
      .filter((x) => x.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 3);
    for (const { j } of near) {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!seen.has(key)) {
        seen.add(key);
        edges.push([i, j]);
      }
    }
  }
  const linePts: THREE.Vector3[] = [];
  edges.forEach(([a, b]) => linePts.push(pos[a], pos[b]));
  const lineGeo = new THREE.BufferGeometry().setFromPoints(linePts);
  const lineMat = new THREE.LineBasicMaterial({ color: 0x4a5d88, transparent: true, opacity: 0.5 });
  globe.add(new THREE.LineSegments(lineGeo, lineMat));

  const adjacency: number[][] = Array.from({ length: N }, () => []);
  edges.forEach(([a, b]) => {
    adjacency[a].push(b);
    adjacency[b].push(a);
  });

  // --- Packets travelling along links ---
  const P = 34;
  type Packet = { from: number; to: number; t: number; speed: number; green: boolean };
  const packets: Packet[] = [];
  const spawn = (p?: Packet): Packet => {
    const from = p ? p.to : Math.floor(rand() * N);
    const options = adjacency[from];
    const to = options[Math.floor(rand() * options.length)];
    return { from, to, t: p ? 0 : rand(), speed: 0.25 + rand() * 0.35, green: rand() < 0.22 };
  };
  for (let i = 0; i < P; i++) packets.push(spawn());

  const packetGeo = new THREE.BufferGeometry();
  const packetPos = new Float32Array(P * 3);
  const packetCol = new Float32Array(P * 3);
  packetGeo.setAttribute('position', new THREE.BufferAttribute(packetPos, 3));
  packetGeo.setAttribute('color', new THREE.BufferAttribute(packetCol, 3));
  const packetMat = new THREE.PointsMaterial({
    size: 0.42,
    map: dot,
    vertexColors: true,
    transparent: true,
    opacity: 1,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  globe.add(new THREE.Points(packetGeo, packetMat));

  // Faint core so the globe reads as a volume
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(R * 0.98, 48, 48),
    new THREE.MeshBasicMaterial({ color: 0x1b2440, transparent: true, opacity: 0.18, depthWrite: false }),
  );
  globe.add(core);

  globe.rotation.set(0.35, 0, 0.12);

  const flash = new Float32Array(N); // 0..1 per node
  const tmp = new THREE.Vector3();
  const c = new THREE.Color();

  // --- Sizing: place globe to the right on wide screens ---
  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const wide = w > 960;
    camera.position.z = wide ? 15 : 17;
    camera.setViewOffset(w, h, wide ? -w * 0.21 : 0, wide ? 0 : -h * 0.12, w, h);
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  // --- Pointer parallax ---
  const target = { x: 0, y: 0 };
  const onMove = (e: PointerEvent) => {
    target.x = (e.clientX / window.innerWidth - 0.5) * 0.35;
    target.y = (e.clientY / window.innerHeight - 0.5) * 0.25;
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  const step = (dt: number) => {
    globe.rotation.y += dt * 0.06;
    globe.rotation.x += (0.35 + target.y - globe.rotation.x) * 0.03;
    globe.rotation.z += (0.12 + target.x * 0.4 - globe.rotation.z) * 0.03;

    packets.forEach((p, i) => {
      p.t += dt * p.speed;
      if (p.t >= 1) {
        flash[p.to] = 1;
        packets[i] = spawn(p);
        p = packets[i];
      }
      tmp.copy(pos[p.from]).lerp(pos[p.to], p.t);
      tmp.toArray(packetPos, i * 3);
      (p.green ? ok : hot).toArray(packetCol, i * 3);
    });
    packetGeo.attributes.position.needsUpdate = true;
    packetGeo.attributes.color.needsUpdate = true;

    for (let i = 0; i < N; i++) {
      if (flash[i] > 0) flash[i] = Math.max(0, flash[i] - dt * 1.4);
      c.copy(base).lerp(hot, flash[i]);
      c.toArray(nodeColors, i * 3);
    }
    nodeGeo.attributes.color.needsUpdate = true;
  };

  // --- Loop with visibility pausing ---
  let raf = 0;
  let last = performance.now();
  let visible = true;
  const loop = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    step(dt);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  };
  const start = () => {
    if (raf || opts.still || !visible || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    visible ? start() : stop();
  });
  io.observe(canvas);
  const onVis = () => (document.hidden ? stop() : start());
  document.addEventListener('visibilitychange', onVis);

  if (opts.still) {
    for (let i = 0; i < 40; i++) step(0.05);
    renderer.render(scene, camera);
  } else {
    start();
  }

  return () => {
    stop();
    ro.disconnect();
    io.disconnect();
    window.removeEventListener('pointermove', onMove);
    document.removeEventListener('visibilitychange', onVis);
    renderer.dispose();
    dot.dispose();
    [nodeGeo, lineGeo, packetGeo, core.geometry].forEach((g) => g.dispose());
    [nodeMat, lineMat, packetMat, core.material as THREE.Material].forEach((m) => m.dispose());
  };
}
