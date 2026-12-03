import * as THREE from 'three';

/**
 * Hero globe: nodes are agents and tools, links are allowed paths, packets are
 * tool calls. Labelled nodes are core skills. Drag to spin; it drifts on scroll.
 */
export function mountNetwork(
  canvas: HTMLCanvasElement,
  labelLayer: HTMLDivElement,
  opts: { still: boolean; labels: string[] },
) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const fog = new THREE.Fog(0xfbfbfb, 10, 24);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 14);

  const dot = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.3, 'rgba(255,255,255,0.85)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();

  const globe = new THREE.Group();
  scene.add(globe);

  let seed = 11;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // --- Nodes ---
  const N = 140;
  const R = 4.6;
  const pos: THREE.Vector3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = golden * i;
    const j = 1 + (rand() - 0.5) * 0.1;
    pos.push(new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r).multiplyScalar(R * j));
  }

  const PALETTES = {
    light: { fog: 0xfbfbfb, base: 0x999999, hot: 0x9a9a9a, ok: 0x1d1d1d, line: 0xcbcbcb, lineOpacity: 0.8, ring: 0x1d1d1d, dust: 0xb3b3b3 },
    dark: { fog: 0x1e1e1e, base: 0x838383, hot: 0x8a8a8a, ok: 0xededed, line: 0x545454, lineOpacity: 0.9, ring: 0xededed, dust: 0x525252 },
  };
  const themeNow = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  const base = new THREE.Color();
  const hot = new THREE.Color();
  const ok = new THREE.Color();
  const signal = new THREE.Color();

  const nodeGeo = new THREE.BufferGeometry().setFromPoints(pos);
  const nodeColors = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) base.toArray(nodeColors, i * 3);
  nodeGeo.setAttribute('color', new THREE.BufferAttribute(nodeColors, 3));
  const nodeMat = new THREE.PointsMaterial({ size: 0.24, map: dot, vertexColors: true, transparent: true, depthWrite: false });
  globe.add(new THREE.Points(nodeGeo, nodeMat));

  // --- Links ---
  const edges: [number, number][] = [];
  const seen = new Set<string>();
  for (let i = 0; i < N; i++) {
    pos
      .map((p, j) => ({ j, d: p.distanceToSquared(pos[i]) }))
      .filter((x) => x.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 3)
      .forEach(({ j }) => {
        const k = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (!seen.has(k)) {
          seen.add(k);
          edges.push([i, j]);
        }
      });
  }
  const lineGeo = new THREE.BufferGeometry().setFromPoints(edges.flatMap(([a, b]) => [pos[a], pos[b]]));
  const lineMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.75 });
  globe.add(new THREE.LineSegments(lineGeo, lineMat));

  const adj: number[][] = Array.from({ length: N }, () => []);
  edges.forEach(([a, b]) => (adj[a].push(b), adj[b].push(a)));

  // --- Skill nodes: glowing halos with HTML labels ---
  const skillIdx = opts.labels.map((_, k) => Math.round((k + 0.5) * (N / opts.labels.length)) % N);
  const haloGeo = new THREE.BufferGeometry().setFromPoints(skillIdx.map((i) => pos[i]));
  const haloMat = new THREE.PointsMaterial({
    size: 0.85,
    map: dot,
    color: signal,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
  });
  globe.add(new THREE.Points(haloGeo, haloMat));

  labelLayer.replaceChildren();
  const labelEls = opts.labels.map((text) => {
    const el = document.createElement('span');
    el.className = 'globe-label';
    el.textContent = text;
    labelLayer.appendChild(el);
    return el;
  });

  // --- Packets ---
  const P = 40;
  type Packet = { from: number; to: number; t: number; speed: number; green: boolean };
  const spawn = (p?: Packet): Packet => {
    const from = p ? p.to : Math.floor(rand() * N);
    const to = adj[from][Math.floor(rand() * adj[from].length)];
    return { from, to, t: p ? 0 : rand(), speed: 0.3 + rand() * 0.4, green: rand() < 0.25 };
  };
  const packets = Array.from({ length: P }, () => spawn());
  const pktGeo = new THREE.BufferGeometry();
  const pktPos = new Float32Array(P * 3);
  const pktCol = new Float32Array(P * 3);
  pktGeo.setAttribute('position', new THREE.BufferAttribute(pktPos, 3));
  pktGeo.setAttribute('color', new THREE.BufferAttribute(pktCol, 3));
  const pktMat = new THREE.PointsMaterial({
    size: 0.42,
    map: dot,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
  });
  globe.add(new THREE.Points(pktGeo, pktMat));

  // --- Orbit rings for depth ---
  const ringMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.2 });
  const rings: THREE.LineLoop[] = [];
  [6.2, 7.1].forEach((rr, k) => {
    const pts = Array.from({ length: 160 }, (_, i) => {
      const a = (i / 160) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a) * rr, 0, Math.sin(a) * rr);
    });
    const ring = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), ringMat);
    ring.rotation.set(1.2 + k * 0.35, 0.3 - k * 0.6, 0);
    scene.add(ring);
    rings.push(ring);
  });

  // --- Dust for depth ---
  const D = 380;
  const dust = new Float32Array(D * 3);
  for (let i = 0; i < D; i++) {
    const v = new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize().multiplyScalar(7 + rand() * 9);
    v.toArray(dust, i * 3);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dust, 3));
  const dustMat = new THREE.PointsMaterial({ size: 0.09, map: dot, transparent: true, opacity: 0.6, depthWrite: false });
  const dustPts = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPts);

  const applyTheme = () => {
    const p = PALETTES[themeNow()];
    fog.color.setHex(p.fog);
    base.setHex(p.base);
    hot.setHex(p.hot);
    ok.setHex(p.ok);
    signal.setHex(p.ok);
    haloMat.color.copy(signal);
    lineMat.color.setHex(p.line);
    lineMat.opacity = p.lineOpacity;
    ringMat.color.setHex(p.ring);
    dustMat.color.setHex(p.dust);
  };
  applyTheme();
  const themeObserver = new MutationObserver(() => {
    applyTheme();
    if (opts.still || !raf) frame();
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  globe.rotation.set(0.3, 0, 0.1);

  // --- Sizing ---
  let w = 1;
  let h = 1;
  const resize = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = (w / h < 1.15 ? 19 * Math.max(1, 1.15 / (w / h)) : 17);
    fog.near = camera.position.z - 5;
    fog.far = camera.position.z + 9;
    camera.clearViewOffset();
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  // --- Interaction: drag to spin with inertia, light parallax ---
  const vel = { x: 0, y: 0 };
  const tilt = { x: 0, y: 0 };
  let dragging = false;
  let lx = 0;
  let ly = 0;
  const onDown = (e: PointerEvent) => {
    dragging = true;
    lx = e.clientX;
    ly = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('grabbing');
  };
  const onMove = (e: PointerEvent) => {
    tilt.x = (e.clientX / window.innerWidth - 0.5) * 0.3;
    tilt.y = (e.clientY / window.innerHeight - 0.5) * 0.2;
    if (!dragging) return;
    vel.y = (e.clientX - lx) * 0.006;
    vel.x = (e.clientY - ly) * 0.004;
    globe.rotation.y += vel.y;
    globe.rotation.x = THREE.MathUtils.clamp(globe.rotation.x + vel.x, -0.9, 1.2);
    lx = e.clientX;
    ly = e.clientY;
  };
  const onUp = () => {
    dragging = false;
    canvas.classList.remove('grabbing');
  };
  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerup', onUp);

  const flash = new Float32Array(N);
  const tmp = new THREE.Vector3();
  const c = new THREE.Color();

  const placeLabels = () => {
    globe.updateMatrixWorld();
    skillIdx.forEach((ni, k) => {
      tmp.copy(pos[ni]).applyMatrix4(globe.matrixWorld);
      const facing = tmp.z / R; // -1 back .. 1 front
      tmp.project(camera);
      const x = (tmp.x * 0.5 + 0.5) * w;
      const y = (-tmp.y * 0.5 + 0.5) * h;
      // Fade on the far side and near the nav bar
      const o = THREE.MathUtils.clamp((facing + 0.15) * 1.6, 0, 1) * THREE.MathUtils.clamp(y / 40, 0, 1);
      const el = labelEls[k];
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -160%) scale(${(0.85 + o * 0.15).toFixed(3)})`;
      el.style.opacity = o.toFixed(2);
    });
  };

  const step = (dt: number) => {
    if (!dragging) {
      vel.x *= 0.92;
      vel.y *= 0.95;
      globe.rotation.y += dt * 0.07 + vel.y;
      globe.rotation.x += (0.3 + tilt.y - globe.rotation.x) * 0.02 + vel.x;
      globe.rotation.z += (0.1 + tilt.x * 0.4 - globe.rotation.z) * 0.02;
    }
    rings[0].rotation.z += dt * 0.05;
    rings[1].rotation.z -= dt * 0.035;
    dustPts.rotation.y += dt * 0.01;

    // Scroll parallax: globe drifts up and back slower than the page

    packets.forEach((p, i) => {
      p.t += dt * p.speed;
      if (p.t >= 1) {
        flash[p.to] = 1;
        p = packets[i] = spawn(p);
      }
      tmp.copy(pos[p.from]).lerp(pos[p.to], p.t).toArray(pktPos, i * 3);
      (p.green ? ok : hot).toArray(pktCol, i * 3);
    });
    pktGeo.attributes.position.needsUpdate = true;
    pktGeo.attributes.color.needsUpdate = true;

    for (let i = 0; i < N; i++) {
      if (flash[i] > 0) flash[i] = Math.max(0, flash[i] - dt * 1.3);
      c.copy(base).lerp(hot, flash[i]).toArray(nodeColors, i * 3);
    }
    nodeGeo.attributes.color.needsUpdate = true;
    haloMat.opacity = 0.3 + Math.sin(performance.now() / 900) * 0.08;
  };

  // --- Loop with pausing ---
  let raf = 0;
  let last = performance.now();
  let visible = true;
  const frame = () => {
    renderer.render(scene, camera);
    placeLabels();
  };
  const loop = (now: number) => {
    step(Math.min((now - last) / 1000, 0.05));
    last = now;
    frame();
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
    frame();
  } else start();

  return () => {
    stop();
    themeObserver.disconnect();
    ro.disconnect();
    io.disconnect();
    canvas.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    document.removeEventListener('visibilitychange', onVis);
    labelLayer.replaceChildren();
    renderer.dispose();
    dot.dispose();
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      (m.material as THREE.Material | undefined)?.dispose?.();
    });
  };
}
