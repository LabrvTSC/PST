// =====================================================================
// ESCENAS 3D EN TIEMPO REAL (Three.js r159, build clásico, sin módulos)
// Cada escena es una función que recibe un contenedor y devuelve un
// objeto con parar(). El motor (ponerEscena) las usa si hay WebGL; si
// no, se queda con los dibujos SVG de escenarios.js.
// Estilo: low poly con luz cálida. Animaciones en tiempo real (no por
// fotograma) y cámara casi fija, con un leve "respirar".
// =====================================================================
const ESCENAS3D = (function () {
  const T = THREE;
  let semilla = 11;
  const rnd = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
  const PI = Math.PI;

  // ------------------------------------------------------------ base común
  function base(cont, o) {
    o = Object.assign({ fondo: null, cielo1: "#4f8fc9", cielo2: "#f3e3c8", niebla: "#bfd0dc", nieblaD: [160, 700],
      fov: 45, cam: [0, 1.6, 7], mira: [0, 1.4, 0], respira: 0.05, exposicion: 1.05 }, o);
    semilla = 11;
    const w = cont.clientWidth || 1280, h = cont.clientHeight || 720;
    const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: "low-power" });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    r.setSize(w, h);
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    r.outputColorSpace = T.SRGBColorSpace;
    r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = o.exposicion;
    r.domElement.className = "lienzo3d";
    cont.appendChild(r.domElement);
    const escena = new T.Scene();
    if (o.niebla) escena.fog = new T.Fog(o.niebla, o.nieblaD[0], o.nieblaD[1]);
    if (o.fondo) escena.background = new T.Color(o.fondo);
    else {
      const cieloMat = new T.ShaderMaterial({
        side: T.BackSide, depthWrite: false, fog: false,
        uniforms: { a: { value: new T.Color(o.cielo1) }, b: { value: new T.Color(o.cielo2) } },
        vertexShader: "varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: "uniform vec3 a; uniform vec3 b; varying vec3 p; void main(){ float t = clamp(p.y*1.5+0.12,0.0,1.0); gl_FragColor = vec4(mix(b,a,t),1.0); }"
      });
      escena.add(new T.Mesh(new T.SphereGeometry(900, 32, 16), cieloMat));
    }
    const camara = new T.PerspectiveCamera(o.fov, w / h, 0.1, 2000);
    const cam0 = new T.Vector3(...o.cam), mira = new T.Vector3(...o.mira);
    camara.position.copy(cam0); camara.lookAt(mira);
    const animados = [];
    let vivo = true, id = 0, ultimo = 0, t = 0;
    const quieto = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const alRedimensionar = () => { const W = cont.clientWidth, H = cont.clientHeight; if (!W || !H) return; r.setSize(W, H); camara.aspect = W / H; camara.updateProjectionMatrix(); };
    window.addEventListener("resize", alRedimensionar);
    function pintar(dt) {
      t += dt;
      // cámara que "respira": desplazamiento mínimo y lento, sin paralaje molesto
      const a = o.respira;
      camara.position.set(cam0.x + Math.sin(t * 0.21) * a, cam0.y + Math.sin(t * 0.33) * a * 0.5, cam0.z + Math.cos(t * 0.17) * a * 0.6);
      camara.lookAt(mira);
      animados.forEach((f) => f(t, dt));
      r.render(escena, camara);
    }
    function bucle(ahora) {
      if (!vivo) return;
      id = requestAnimationFrame(bucle);
      if (ahora - ultimo < 1000 / 32) return;           // ~30 fps: suficiente y no castiga portátiles
      const dt = Math.min(0.1, (ahora - (ultimo || ahora)) / 1000); ultimo = ahora;
      pintar(dt);
    }
    return {
      r, escena, camara, animados,
      fijarCamara(p, m) { cam0.set(...p); mira.set(...m); camara.position.copy(cam0); camara.lookAt(mira); },
      empezar() { if (quieto) pintar(0); else id = requestAnimationFrame(bucle); },
      parar() {
        vivo = false; cancelAnimationFrame(id); window.removeEventListener("resize", alRedimensionar);
        escena.traverse((m) => {
          if (m.geometry) m.geometry.dispose();
          if (m.material) [].concat(m.material).forEach((x) => { if (x.map) x.map.dispose(); if (x.emissiveMap) x.emissiveMap.dispose(); x.dispose(); });
        });
        r.dispose(); try { r.forceContextLoss(); } catch (e) { /* nada */ } r.domElement.remove();
      }
    };
  }

  // ------------------------------------------------------------ utilidades
  const mat = (c, extra) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85, metalness: 0, flatShading: true }, extra));
  const liso = (c, extra) => mat(c, Object.assign({ flatShading: false }, extra));
  function caja(padre, w, h, d, color, x, y, z, extra) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), typeof color === "string" ? liso(color, extra) : color);
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; padre.add(m); return m;
  }
  function cilindro(padre, r1, r2, h, color, x, y, z, seg, extra) {
    const m = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg || 16), typeof color === "string" ? liso(color, extra) : color);
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; padre.add(m); return m;
  }
  // Textura dibujada en un canvas 2D (pantallas, carteles, pizarras)
  function lienzo(w, h, dibujar) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const ctx = c.getContext("2d"); dibujar(ctx, w, h);
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    tex.redibujar = (f) => { f(ctx, w, h); tex.needsUpdate = true; };
    return tex;
  }
  function pantalla(padre, w, h, tex, x, y, z, ry, brillo) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: brillo || 0.9, roughness: 0.4 }));
    m.position.set(x, y, z); m.rotation.y = ry || 0; padre.add(m); return m;
  }
  function difuso(color) {   // textura redonda suave para humo, brasas, halos
    return lienzo(64, 64, (ctx) => { const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, color); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64); });
  }

  // ------------------------------------------------------------ luces
  function luzExterior(escena, o) {
    o = Object.assign({ sol: "#ffe2b8", fuerza: 2.8, cielo: "#bcd9ee", suelo: "#5b6b4a", amb: 0.75, pos: [-80, 55, 40], area: 90 }, o);
    escena.add(new T.HemisphereLight(o.cielo, o.suelo, o.amb));
    const d = new T.DirectionalLight(o.sol, o.fuerza); d.position.set(...o.pos); d.castShadow = true;
    d.shadow.mapSize.set(2048, 2048);
    const c = d.shadow.camera; c.left = -o.area; c.right = o.area; c.top = o.area; c.bottom = -o.area; c.near = 1; c.far = 500;
    d.shadow.bias = -0.0005; d.shadow.normalBias = 0.4; escena.add(d); return d;
  }
  function luzInterior(escena, o) {
    o = Object.assign({ amb: "#fff4e6", ambF: 0.85, suelo: "#6b5a48", sol: "#fff0d8", solF: 1.6, solPos: [-3, 6, -8], area: 8 }, o);
    escena.add(new T.HemisphereLight(o.amb, o.suelo, o.ambF));
    const d = new T.DirectionalLight(o.sol, o.solF); d.position.set(...o.solPos); d.castShadow = true;
    d.shadow.mapSize.set(1024, 1024);
    const c = d.shadow.camera; c.left = -o.area; c.right = o.area; c.top = o.area; c.bottom = -o.area; c.near = 0.5; c.far = 40;
    d.shadow.bias = -0.0008; d.shadow.normalBias = 0.03; escena.add(d);
    return d;
  }
  function lampara(padre, x, y, z, color, fuerza, alcance) {
    const g = new T.Group();
    cilindro(g, 0.02, 0.02, 0.6, "#333", 0, 0.3, 0, 6);
    const pantallaL = new T.Mesh(new T.ConeGeometry(0.28, 0.22, 20, 1, true), liso("#2f2f2f", { side: T.DoubleSide })); pantallaL.position.y = -0.05; g.add(pantallaL);
    const bombilla = new T.Mesh(new T.SphereGeometry(0.08, 12, 8), new T.MeshStandardMaterial({ color: "#fff", emissive: color || "#ffd9a0", emissiveIntensity: 3 })); bombilla.position.y = -0.12; g.add(bombilla);
    const l = new T.PointLight(color || "#ffd9a0", (fuerza || 6) * 0.7, alcance || 6, 2); l.position.y = -0.35; g.add(l);
    g.position.set(x, y, z); padre.add(g); g.luz = l; g.bombilla = bombilla; return g;
  }

  // ------------------------------------------------------------ paisaje
  function terreno(escena, o) {
    o = Object.assign({ ancho: 900, fondo: 900, seg: 150, alto: 14, cima: 0, radioCima: 80, plano: 0, color1: "#7f9468", color2: "#a7b585", roca: "#8d8574" }, o);
    const g = new T.PlaneGeometry(o.ancho, o.fondo, o.seg, o.seg); g.rotateX(-PI / 2);
    const p = g.attributes.position, col = [];
    const c1 = new T.Color(o.color1), c2 = new T.Color(o.color2), cr = new T.Color(o.roca);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), rr = Math.hypot(x, z);
      let y = o.cima * Math.exp(-Math.pow(rr / o.radioCima, 2))
        + Math.sin(x * 0.018) * Math.cos(z * 0.022) * o.alto * Math.min(1, rr / 60)
        + Math.sin(x * 0.051 + 1.3) * Math.sin(z * 0.043) * o.alto * 0.35 * Math.min(1, rr / 40)
        + Math.min(45, Math.max(0, -z - 200) * 0.22);
      if (rr < o.plano) y = o.cima - 0.5;
      y += (rnd() - 0.5) * 1.0;
      p.setY(i, y);
      const tt = Math.min(1, Math.max(0, (y - o.cima * 0.2) / 70));
      const c = c1.clone().lerp(c2, rnd() * 0.5).lerp(cr, Math.max(0, tt - 0.55) * 1.6);
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }));
    m.receiveShadow = true; escena.add(m);
    const ray = new T.Raycaster();
    m.alturaEn = (x, z) => { ray.set(new T.Vector3(x, 400, z), new T.Vector3(0, -1, 0)); const hh = ray.intersectObject(m)[0]; return hh ? hh.point.y : 0; };
    return m;
  }
  function pino(escala, color) {
    const g = new T.Group();
    const tronco = new T.Mesh(new T.CylinderGeometry(0.25, 0.35, 2, 6), mat("#5a4030")); tronco.position.y = 1; tronco.castShadow = true; g.add(tronco);
    const verde = mat(color || "#3f6b3a");
    [[2.2, 3.2, 2.6], [1.7, 2.8, 4.2], [1.1, 2.2, 5.6]].forEach(([rad, alt, y]) => { const c = new T.Mesh(new T.ConeGeometry(rad, alt, 7), verde); c.position.y = y; c.castShadow = true; c.receiveShadow = true; g.add(c); });
    g.scale.setScalar(escala); return g;
  }
  function bosque(escena, ter, animados, zona, n, colores) {
    const pinos = [];
    for (let i = 0; i < n; i++) {
      const x = zona[0] + rnd() * (zona[1] - zona[0]), z = zona[2] + rnd() * (zona[3] - zona[2]);
      const p = pino(0.8 + rnd() * 0.9, (colores || ["#3f6b3a", "#355e33", "#4a7840"])[i % 3]);
      p.position.set(x, ter.alturaEn(x, z) - 0.2, z); p.rotation.y = rnd() * 6;
      escena.add(p); pinos.push([p, rnd() * 6, 0.6 + rnd() * 0.5]);
    }
    animados.push((t) => pinos.forEach(([p, f, v]) => { p.rotation.z = Math.sin(t * v + f) * 0.018; }));
    return pinos;
  }
  function nubes(escena, animados, n, altura, opac) {
    const blanco = new T.MeshLambertMaterial({ color: "#ffffff", emissive: "#c9d6e2", emissiveIntensity: 0.55, flatShading: true, transparent: true, opacity: opac || 0.95, fog: false });
    const grupo = [];
    for (let i = 0; i < n; i++) {
      const c = new T.Group();
      for (let k = 0; k < 5; k++) { const s = new T.Mesh(new T.IcosahedronGeometry(5 + rnd() * 5, 1), blanco); s.position.set(k * 6 - 12, rnd() * 2.5, rnd() * 5); s.scale.y = 0.55; c.add(s); }
      c.position.set(-400 + rnd() * 800, altura + rnd() * 40, -250 - rnd() * 250);
      escena.add(c); grupo.push([c, 1.2 + rnd() * 1.4]);      // unidades por segundo: muy despacio
    }
    animados.push((t, dt) => grupo.forEach(([c, v]) => { c.position.x += v * dt; if (c.position.x > 480) c.position.x = -480; }));
  }
  function cordales(escena, colores) {
    (colores || [["#93a9b8", -470, 55], ["#b3c4d1", -560, 75]]).forEach(([c, z, h]) => {
      for (let k = -6; k <= 6; k++) {
        const hh = h + rnd() * 35;
        const m = new T.Mesh(new T.ConeGeometry(hh * 2.6, hh, 8), new T.MeshLambertMaterial({ color: c, flatShading: true, fog: false }));
        m.position.set(k * 120 + rnd() * 50, hh / 2 - 10, z + rnd() * 40); m.rotation.y = rnd() * 3; m.scale.z = 0.6; escena.add(m);
      }
    });
  }
  function torre(alto, antenas, color) {
    const g = new T.Group();
    const acero = liso(color || "#9aa3ad", { metalness: 0.6, roughness: 0.45 });
    const r0 = 2.2, r1 = 0.8;
    const pata = (a, y) => new T.Vector3(Math.cos(a) * (r0 + (r1 - r0) * y / alto), y, Math.sin(a) * (r0 + (r1 - r0) * y / alto));
    const barra = (p, q, gr) => { const d = q.clone().sub(p), l = d.length(); const b = new T.Mesh(new T.CylinderGeometry(gr, gr, l, 5), acero); b.position.copy(p).add(q).multiplyScalar(0.5); b.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); b.castShadow = true; g.add(b); };
    const angs = [0, 2.094, 4.189], tramos = 8;
    angs.forEach((a) => barra(pata(a, 0), pata(a, alto), 0.14));
    for (let k = 0; k < tramos; k++) {
      const y0 = alto * k / tramos, y1 = alto * (k + 1) / tramos;
      angs.forEach((a, i) => { const b2 = angs[(i + 1) % 3]; barra(pata(a, y0), pata(b2, y1), 0.06); barra(pata(b2, y0), pata(a, y1), 0.06); barra(pata(a, y1), pata(b2, y1), 0.07); });
    }
    (antenas || []).forEach(([y, ang, diam]) => {
      const perfil = []; for (let i = 0; i <= 10; i++) { const x = (diam / 2) * i / 10; perfil.push(new T.Vector2(x, (x * x) / (diam * 0.9))); }
      const ant = new T.Group();
      const plato = new T.Mesh(new T.LatheGeometry(perfil, 28), liso("#eef1f4", { roughness: 0.5, side: T.DoubleSide })); plato.rotation.x = -PI / 2;
      const radomo = new T.Mesh(new T.CylinderGeometry(diam / 2, diam / 2, 0.25, 28), liso("#e3e7ea")); radomo.rotation.x = PI / 2; radomo.position.z = diam / 3.6 + 0.1;
      const soporte = new T.Mesh(new T.BoxGeometry(0.3, 0.3, 1.4), acero); soporte.position.z = -0.7;
      plato.castShadow = radomo.castShadow = true; ant.add(plato, radomo, soporte);
      const rad = r0 + (r1 - r0) * y / alto + 1.2;
      ant.position.set(Math.cos(ang) * rad, y, Math.sin(ang) * rad); ant.rotation.y = -ang + PI / 2; g.add(ant);
    });
    const baliza = new T.Mesh(new T.SphereGeometry(0.35, 12, 8), new T.MeshStandardMaterial({ color: "#ff3b2f", emissive: "#ff2a1a", emissiveIntensity: 2 }));
    baliza.position.y = alto + 0.4; g.add(baliza); g.baliza = baliza; return g;
  }
  function baliza(animados, tw) { animados.push((t) => { tw.baliza.material.emissiveIntensity = (t % 1.6) < 0.25 ? 4 : 0.3; }); }

  // ------------------------------------------------------------ interiores
  // Habitación vista desde dentro: suelo, pared del fondo con ventana opcional y paredes laterales.
  function habitacion(escena, o) {
    o = Object.assign({ ancho: 11, fondo: 9, alto: 3.2, suelo: "#a88f72", pared: "#ece4d6", lateral: "#e2d8c6", techo: "#f3eee6", ventana: null, zocalo: "#7d6a55" }, o);
    const g = new T.Group(); escena.add(g);
    const W = o.ancho, D = o.fondo, H = o.alto, zF = -D / 2;
    const suelo = new T.Mesh(new T.PlaneGeometry(W, D + 4), liso(o.suelo, { roughness: 0.75 })); suelo.rotation.x = -PI / 2; suelo.position.z = 2; suelo.receiveShadow = true; g.add(suelo);
    // tablas del suelo
    for (let i = -W / 2; i < W / 2; i += 0.6) { const l = new T.Mesh(new T.PlaneGeometry(0.02, D + 4), liso("#000", { transparent: true, opacity: 0.08 })); l.rotation.x = -PI / 2; l.position.set(i, 0.002, 2); g.add(l); }
    const techo = new T.Mesh(new T.PlaneGeometry(W, D + 4), liso(o.techo, { emissive: o.techo, emissiveIntensity: o.techoLuz === undefined ? 0.35 : o.techoLuz })); techo.rotation.x = PI / 2; techo.position.set(0, H, 2); g.add(techo);
    const pared = liso(o.pared), lat = liso(o.lateral);
    if (o.ventana) {
      const [vx, vy, vw, vh] = o.ventana;
      caja(g, W, vy - vh / 2, 0.2, pared, 0, (vy - vh / 2) / 2, zF);
      caja(g, W, H - (vy + vh / 2), 0.2, pared, 0, (H + vy + vh / 2) / 2, zF);
      caja(g, vx - vw / 2 + W / 2, vh, 0.2, pared, (-W / 2 + vx - vw / 2) / 2, vy, zF);
      caja(g, W / 2 - (vx + vw / 2), vh, 0.2, pared, (W / 2 + vx + vw / 2) / 2, vy, zF);
      // marco y parteluz
      const marco = liso("#f7f5f0");
      caja(g, vw + 0.16, 0.08, 0.26, marco, vx, vy - vh / 2, zF); caja(g, vw + 0.16, 0.08, 0.26, marco, vx, vy + vh / 2, zF);
      caja(g, 0.08, vh, 0.26, marco, vx - vw / 2, vy, zF); caja(g, 0.08, vh, 0.26, marco, vx + vw / 2, vy, zF); caja(g, 0.06, vh, 0.24, marco, vx, vy, zF);
      caja(g, vw + 0.4, 0.06, 0.4, marco, vx, vy - vh / 2 - 0.03, zF + 0.15);
      // vista exterior: lienzo con cielo y sierra
      const vista = lienzo(1024, 512, (ctx, w, h) => {
        const gr = ctx.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, o.cieloV || "#6fa8d6"); gr.addColorStop(1, o.cieloV2 || "#f1e2c6"); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
        const capa = (col, base, amp, f) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, h); for (let x = 0; x <= w; x += 8) ctx.lineTo(x, base - Math.abs(Math.sin(x * f) * amp) - Math.sin(x * f * 2.7) * amp * 0.3); ctx.lineTo(w, h); ctx.fill(); };
        capa("#a9bccb", h * 0.55, 70, 0.006); capa("#7f9a84", h * 0.7, 50, 0.011); capa("#5e7a55", h * 0.86, 30, 0.02);
      });
      const v = new T.Mesh(new T.PlaneGeometry(vw * 2.4, vh * 2.4), new T.MeshBasicMaterial({ map: vista, fog: false }));
      v.position.set(vx, vy, zF - 2.5); g.add(v);
    } else caja(g, W, H, 0.2, pared, 0, H / 2, zF);
    caja(g, W, 0.12, 0.04, o.zocalo, 0, 0.06, zF + 0.12);
    caja(g, 0.2, H, D + 4, lat, -W / 2, H / 2, 2);
    caja(g, 0.2, H, D + 4, lat, W / 2, H / 2, 2);
    g.dims = { W, D, H, zF };
    return g;
  }
  function mesa(padre, x, z, w, d, color, patas) {
    const g = new T.Group();
    caja(g, w, 0.06, d, color || "#8b6b4a", 0, 0.75, 0);
    const pc = patas || "#3b3b3b";
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => caja(g, 0.06, 0.75, 0.06, pc, a * (w / 2 - 0.08), 0.375, b * (d / 2 - 0.08)));
    g.position.set(x, 0, z); padre.add(g); return g;
  }
  function silla(padre, x, z, ry, color) {
    const g = new T.Group(), c = color || "#2f3a4a";
    caja(g, 0.5, 0.08, 0.5, c, 0, 0.48, 0); caja(g, 0.5, 0.55, 0.06, c, 0, 0.8, -0.24);
    cilindro(g, 0.03, 0.03, 0.45, "#444", 0, 0.24, 0, 6); caja(g, 0.5, 0.03, 0.06, "#444", 0, 0.03, 0); caja(g, 0.06, 0.03, 0.5, "#444", 0, 0.03, 0);
    g.position.set(x, 0, z); g.rotation.y = ry || 0; padre.add(g); return g;
  }
  function monitor(padre, x, y, z, ry, tex, ancho) {
    const g = new T.Group(), a = ancho || 0.62;
    caja(g, a, a * 0.6, 0.04, "#1c1f24", 0, 0.32 + a * 0.3, 0);
    pantalla(g, a - 0.04, a * 0.6 - 0.04, tex, 0, 0.32 + a * 0.3, 0.022, 0, 1.1);
    caja(g, 0.06, 0.3, 0.06, "#1c1f24", 0, 0.15, -0.03); caja(g, 0.25, 0.02, 0.18, "#1c1f24", 0, 0.01, -0.03);
    g.position.set(x, y, z); g.rotation.y = ry || 0; padre.add(g); return g;
  }
  function papeles(padre, x, y, z, n) {
    for (let i = 0; i < n; i++) { const p = caja(padre, 0.21, 0.004, 0.3, "#fbfaf6", x + (rnd() - 0.5) * 0.25, y + i * 0.006, z + (rnd() - 0.5) * 0.15); p.rotation.y = (rnd() - 0.5) * 0.6; p.castShadow = false; }
  }
  function planta(padre, x, z, escala) {
    const g = new T.Group();
    cilindro(g, 0.22, 0.17, 0.4, "#b5652d", 0, 0.2, 0, 12, { flatShading: true });
    for (let i = 0; i < 9; i++) { const h = new T.Mesh(new T.ConeGeometry(0.1, 0.8, 4), mat(["#3f7a3a", "#4f8f45", "#2f6a33"][i % 3])); h.position.set((rnd() - 0.5) * 0.2, 0.75, (rnd() - 0.5) * 0.2); h.rotation.set((rnd() - 0.5) * 0.9, 0, (rnd() - 0.5) * 0.9); h.castShadow = true; g.add(h); }
    g.position.set(x, 0, z); g.scale.setScalar(escala || 1); padre.add(g); return g;
  }
  function estanteria(padre, x, z, ry, w, h, color, relleno) {
    const g = new T.Group(), c = color || "#7a6650";
    caja(g, 0.05, h, 0.4, c, -w / 2, h / 2, 0); caja(g, 0.05, h, 0.4, c, w / 2, h / 2, 0);
    const baldas = 5;
    for (let i = 0; i <= baldas; i++) {
      const y = 0.05 + i * (h - 0.1) / baldas; caja(g, w, 0.04, 0.4, c, 0, y, 0);
      if (relleno && i < baldas) relleno(g, y + 0.02, w, (h - 0.1) / baldas);
    }
    g.position.set(x, 0, z); g.rotation.y = ry || 0; padre.add(g); return g;
  }
  function libros(g, y, w, alto) {
    let x = -w / 2 + 0.08;
    while (x < w / 2 - 0.1) { const a = 0.04 + rnd() * 0.05, hh = alto * (0.55 + rnd() * 0.35);
      caja(g, a, hh, 0.26, ["#8c3b3b", "#3b5a8c", "#d9b45a", "#4f7a4f", "#e9e4d6", "#5a4a7a"][Math.floor(rnd() * 6)], x + a / 2, y + hh / 2, 0.02).castShadow = false; x += a + 0.005; if (rnd() < 0.12) x += 0.15; }
  }
  function cartel(padre, texto, x, y, z, ry, o) {
    o = Object.assign({ w: 2.4, h: 0.6, fondo: "#2f3a4a", color: "#f6e05e", fuente: "bold 120px Georgia, serif", brillo: 0.3, neon: false }, o);
    const tex = lienzo(1024, 256, (ctx, w, h) => {
      ctx.fillStyle = o.fondo; ctx.fillRect(0, 0, w, h);
      ctx.font = o.fuente; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      if (o.neon) { ctx.shadowColor = o.color; ctx.shadowBlur = 30; }
      ctx.fillStyle = o.color; ctx.fillText(texto, w / 2, h / 2 + 6);
    });
    return pantalla(padre, o.w, o.h, tex, x, y, z, ry, o.brillo);
  }

  // ===================================================== ESCENAS
  // ------------------------------------------------------------ obra en Pico Rayo
  function obra(cont) {
    const b = base(cont, { cam: [32, 0, 44], mira: [-2, 0, -4], respira: 0.35 });
    const { escena, animados } = b;
    luzExterior(escena);
    const ter = terreno(escena, { cima: 30, radioCima: 95, plano: 16 });
    const yT = ter.alturaEn(0, 0);
    b.fijarCamara([32, yT + 8, 44], [-2, yT + 15, -4]);
    const grava = new T.Mesh(new T.CircleGeometry(16, 40), mat("#b8ad98")); grava.rotation.x = -PI / 2; grava.position.y = yT + 0.05; grava.receiveShadow = true; escena.add(grava);
    const tw = torre(30, [[27, -0.4, 2.6], [24, 2.3, 2.0], [20, 4.1, 1.4]]); tw.position.set(0, yT, 0); escena.add(tw); baliza(animados, tw);
    const cas = new T.Group(); caja(cas, 5, 3, 3.6, "#d9d4c7", 0, 1.5, 0); caja(cas, 5.4, 0.3, 4, "#8a8f96", 0, 3.15, 0); caja(cas, 1.1, 2.1, 0.1, "#6b7380", -1.2, 1.05, 1.82);
    cas.position.set(8, yT, 4); cas.rotation.y = -0.4; escena.add(cas);
    // grúa
    const gr = new T.Group(), am = liso("#f2c230", { roughness: 0.6 });
    caja(gr, 6, 1.6, 2.6, am, 0, 1.2, 0); caja(gr, 2, 1.6, 2.4, am, 2.2, 2.6, 0);
    const brazo = caja(gr, 0.7, 22, 0.7, am, -6, 10, 0); brazo.rotation.z = 0.5;
    [[-2, 1.4], [2, 1.4], [-2, -1.4], [2, -1.4]].forEach(([x, z]) => { const ru = cilindro(gr, 0.6, 0.6, 0.5, "#222", x, 0.4, z, 12); ru.rotation.x = PI / 2; });
    gr.position.set(-10, yT, 7); gr.rotation.y = 0.5; escena.add(gr);
    const valla = liso("#7d858e", { metalness: 0.5, roughness: 0.5 });
    for (let k = 0; k < 28; k++) { if (k > 4 && k < 7) continue; const a = k / 28 * PI * 2; cilindro(escena, 0.06, 0.06, 2, valla, Math.cos(a) * 14.5, yT + 1, Math.sin(a) * 14.5, 5); }
    bosque(escena, ter, animados, [22, 90, -70, 30], 55);
    bosque(escena, ter, animados, [-110, -24, -90, 10], 55);
    bosque(escena, ter, animados, [-160, 160, -260, -110], 160);
    nubes(escena, animados, 10, 95); cordales(escena);
    b.empezar(); return b;
  }

  // ------------------------------------------------------------ oficina de Enlaza Telecom
  function oficina(cont) {
    const b = base(cont, { fondo: "#d9cfc0", niebla: null, fov: 50, cam: [0.4, 1.65, 6.4], mira: [-0.6, 1.25, 0], respira: 0.04 });
    const { escena, animados } = b;
    luzInterior(escena, { solPos: [2, 5, -9], solF: 1.8 });
    const h = habitacion(escena, { ventana: [2.4, 1.75, 3.4, 1.7] });
    lampara(escena, -1.2, 3.2, 0.6, "#ffe0b0", 5, 6); lampara(escena, 2.2, 3.2, 1.8, "#ffe0b0", 4, 6);
    // mesa de Tomás
    const m = mesa(escena, -1.2, 0.6, 2.2, 1.0, "#7a5a3c");
    const graf = lienzo(512, 320, (ctx, w, hh) => { ctx.fillStyle = "#16324f"; ctx.fillRect(0, 0, w, hh); ctx.strokeStyle = "#4fd1c5"; ctx.lineWidth = 6; ctx.beginPath(); [40, 120, 90, 170, 140, 230, 200].forEach((v, i) => ctx.lineTo(30 + i * 75, hh - v)); ctx.stroke();
      ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 30px sans-serif"; ctx.fillText("Red Sierra Alta · vanos", 24, 44); });
    monitor(escena, -1.5, 0.78, 0.35, 0.15, graf);
    papeles(escena, -0.55, 0.785, 0.75, 6);
    const cuaderno = caja(escena, 0.3, 0.03, 0.4, "#1d1d1d", -0.75, 0.8, 0.5); cuaderno.rotation.y = 0.4;
    const taza = cilindro(escena, 0.05, 0.045, 0.1, "#e05a47", -2.05, 0.83, 0.8, 14);
    silla(escena, -1.2, 1.5, PI, "#3a4a5e");
    // archivador y pizarra
    caja(escena, 0.6, 1.3, 0.55, "#8b949e", -4.6, 0.65, -2.4, { metalness: 0.4, roughness: 0.5 });
    const pizarra = lienzo(1024, 640, (ctx, w, hh) => {
      ctx.fillStyle = "#fbfbf8"; ctx.fillRect(0, 0, w, hh); ctx.strokeStyle = "#b9b9b0"; ctx.lineWidth = 14; ctx.strokeRect(0, 0, w, hh);
      ctx.fillStyle = "#2b4c8c"; ctx.font = "bold 70px 'Comic Sans MS', cursive"; ctx.fillText("Arranque: viernes S3", 60, 120);
      ctx.fillStyle = "#c0392b"; ctx.fillText("4.2 ≠ oferta ??", 60, 240);
      ctx.strokeStyle = "#2b4c8c"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(80, 420); ctx.lineTo(380, 330); ctx.lineTo(700, 400); ctx.lineTo(940, 300); ctx.stroke();
      [[80, 420], [380, 330], [700, 400], [940, 300]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 18, 0, 7); ctx.fillStyle = "#2b4c8c"; ctx.fill(); });
    });
    const piz = pantalla(escena, 2.4, 1.5, pizarra, -h.dims.W / 2 + 0.12, 1.7, -0.8, PI / 2, 0.15);
    estanteria(escena, 4.6, -2.6, -PI / 2, 1.6, 2.2, "#6d5a44", libros);
    planta(escena, 4.4, -0.6, 1.1);
    planta(escena, -4.5, 1.6, 0.9);
    // segunda mesa, alfombra, reloj y perchero
    mesa(escena, 2.6, -1.6, 1.8, 0.9, "#7a5a3c"); silla(escena, 2.6, -0.9, PI, "#3a4a5e");
    monitor(escena, 2.6, 0.78, -1.85, 0, lienzo(512, 320, (ctx, w, hh) => { ctx.fillStyle = "#1f2a36"; ctx.fillRect(0, 0, w, hh); ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 34px sans-serif"; ctx.fillText("Correo (37)", 24, 50); for (let i = 0; i < 6; i++) { ctx.fillStyle = i === 0 ? "#f6ad55" : "#4a5568"; ctx.fillRect(24, 80 + i * 36, 460, 24); } }));
    const alf = new T.Mesh(new T.PlaneGeometry(3.4, 2.2), liso("#7b3f3f", { roughness: 1 })); alf.rotation.x = -PI / 2; alf.position.set(-1.2, 0.01, 0.9); alf.receiveShadow = true; escena.add(alf);
    const relojT = lienzo(256, 256, (ctx) => { ctx.fillStyle = "#fffdf6"; ctx.beginPath(); ctx.arc(128, 128, 118, 0, 7); ctx.fill(); ctx.strokeStyle = "#333"; ctx.lineWidth = 10; ctx.stroke(); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(128, 56); ctx.moveTo(128, 128); ctx.lineTo(176, 128); ctx.stroke(); });
    pantalla(escena, 0.5, 0.5, relojT, -0.6, 2.55, h.dims.zF + 0.12, 0, 0.1);
    const perch = new T.Group(); cilindro(perch, 0.03, 0.03, 1.8, "#4a3a2a", 0, 0.9, 0, 8); cilindro(perch, 0.2, 0.25, 0.05, "#4a3a2a", 0, 0.02, 0, 12); const abrigo = caja(perch, 0.45, 0.8, 0.2, "#3d4a5c", 0.05, 1.3, 0.08); abrigo.rotation.z = 0.08; perch.position.set(-4.4, 0, -1.2); escena.add(perch);
    // polvo en el haz de luz de la ventana
    const polvo = particulas(escena, 160, [0.5, 4.3], [0.3, 2.8], [-4.2, 0.8], "#fff3dc", 0.035, 0.5);
    animados.push((t, dt) => polvo.flotar(t, dt, 0.04));
    b.empezar(); return b;
  }

  // ------------------------------------------------------------ sala técnica
  function sala(cont) {
    const b = base(cont, { fondo: "#c9d3dc", niebla: null, fov: 50, cam: [0.3, 1.65, 6.4], mira: [-0.4, 1.3, 0], respira: 0.04 });
    const { escena, animados } = b;
    luzInterior(escena, { amb: "#eef4ff", sol: "#e8f1ff", solPos: [-3, 6, -9], solF: 1.3 });
    const h = habitacion(escena, { pared: "#dfe6ec", lateral: "#d3dbe3", suelo: "#8e9aa6", ventana: [-2.6, 1.8, 2.6, 1.5] });
    lampara(escena, 0, 3.2, 0.5, "#eaf4ff", 5, 7);
    const perfil = lienzo(800, 450, (ctx, w, hh) => {
      ctx.fillStyle = "#0f2235"; ctx.fillRect(0, 0, w, hh);
      ctx.fillStyle = "#c9b79c"; ctx.beginPath(); ctx.moveTo(0, hh); ctx.lineTo(0, 140); ctx.lineTo(80, 120); ctx.lineTo(260, 330); ctx.lineTo(420, 360); ctx.lineTo(600, 300); ctx.lineTo(660, 270); ctx.lineTo(720, 300); ctx.lineTo(w, 320); ctx.lineTo(w, hh); ctx.fill();
      ctx.strokeStyle = "#4fd1c5"; ctx.setLineDash([10, 8]); ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(400, 190, 330, 30, 0.2, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = "#fc8181"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(70, 120); ctx.lineTo(740, 265); ctx.stroke();
      ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 28px sans-serif"; ctx.fillText("Vano 5 · 15 GHz · 20 km · F1 = 6,0 m", 20, 40);
    });
    const espectro = lienzo(800, 450, (ctx, w, hh) => { ctx.fillStyle = "#101a26"; ctx.fillRect(0, 0, w, hh); ctx.strokeStyle = "#f6ad55"; ctx.lineWidth = 3; ctx.beginPath(); for (let x = 0; x < w; x += 4) { const y = hh * 0.8 - Math.exp(-Math.pow((x - 400) / 60, 2)) * 260 - Math.random() * 14; ctx.lineTo(x, y); } ctx.stroke(); ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 28px sans-serif"; ctx.fillText("Nivel recibido (dBm)", 20, 40); });
    mesa(escena, -0.4, 0.4, 3.2, 1.0, "#c7ccd2", "#7a8591");
    monitor(escena, -1.3, 0.78, 0.15, 0.12, perfil, 0.8);
    monitor(escena, 0.3, 0.78, 0.1, -0.1, espectro, 0.8);
    silla(escena, -0.6, 1.4, PI, "#2f4f6f");
    // rack con leds
    const rack = new T.Group(); caja(rack, 0.8, 2.1, 0.8, "#2a2f36", 0, 1.05, 0, { metalness: 0.5, roughness: 0.4 });
    const leds = [];
    for (let i = 0; i < 14; i++) for (let j = 0; j < 4; j++) { const l = new T.Mesh(new T.SphereGeometry(0.018, 6, 4), new T.MeshStandardMaterial({ color: "#111", emissive: ["#48bb78", "#48bb78", "#f6ad55", "#4fd1c5"][j], emissiveIntensity: 2 })); l.position.set(-0.25 + j * 0.15, 0.35 + i * 0.12, 0.41); rack.add(l); leds.push([l, rnd() * 10, 0.6 + rnd() * 2]); }
    rack.position.set(3.8, 0, -2.6); rack.rotation.y = -0.5; escena.add(rack);
    animados.push((t) => leds.forEach(([l, f, v]) => { l.material.emissiveIntensity = Math.sin(t * v * 3 + f) > 0.2 ? 2.4 : 0.2; }));
    // antena de muestra
    const tri = new T.Group();
    [0, 2.094, 4.189].forEach((a) => { const pata = cilindro(tri, 0.025, 0.025, 1.3, "#555", Math.cos(a) * 0.3, 0.62, Math.sin(a) * 0.3, 6); pata.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25); });
    const perfilP = []; for (let i = 0; i <= 10; i++) { const x = 0.45 * i / 10; perfilP.push(new T.Vector2(x, x * x / 0.8)); }
    const plato = new T.Mesh(new T.LatheGeometry(perfilP, 28), liso("#eef1f4", { side: T.DoubleSide, roughness: 0.5 })); plato.rotation.x = PI / 2 - 0.35; plato.position.y = 1.4; plato.scale.setScalar(0.8); plato.castShadow = true; tri.add(plato);
    tri.position.set(3.4, 0, 0.6); tri.rotation.y = -0.5; escena.add(tri);
    animados.push((t) => { if (Math.floor(t * 2) % 6 === 0) espectro.redibujar((ctx, w, hh) => { ctx.fillStyle = "#101a26"; ctx.fillRect(0, 50, w, hh); ctx.strokeStyle = "#f6ad55"; ctx.lineWidth = 3; ctx.beginPath(); for (let x = 0; x < w; x += 4) ctx.lineTo(x, hh * 0.8 - Math.exp(-Math.pow((x - 400) / 60, 2)) * 260 - Math.random() * 14); ctx.stroke(); }); });
    planta(escena, -4.4, -2.5, 1.2);
    b.empezar(); return b;
  }

  // ------------------------------------------------------------ bar El Repetidor
  function bar(cont) {
    const b = base(cont, { fondo: "#2a1a12", niebla: null, fov: 50, cam: [0.6, 1.6, 6.2], mira: [-0.5, 1.35, 0], respira: 0.04, exposicion: 1.15 });
    const { escena, animados } = b;
    escena.add(new T.HemisphereLight("#ffd7a8", "#4a2e1c", 0.9));
    const h = habitacion(escena, { alto: 3.8, pared: "#8a5638", lateral: "#7a4a30", suelo: "#6a452c", techo: "#4a3020", zocalo: "#3d271b", techoLuz: 0.2 });
    // azulejos bajos
    for (let x = -5.4; x < 5.5; x += 0.3) for (let y = 0.05; y < 1.1; y += 0.3) caja(escena, 0.28, 0.28, 0.02, ((x * 10 + y * 10) | 0) % 2 ? "#e9dcc4" : "#2f6f8f", x + 0.15, y + 0.12, h.dims.zF + 0.11).castShadow = false;
    // barra
    caja(escena, 6.2, 1.05, 0.7, "#6b3f22", -1, 0.53, -2.2); caja(escena, 6.4, 0.08, 0.85, "#a8744f", -1, 1.08, -2.2);
    for (let i = 0; i < 5; i++) { const t2 = new T.Group(); cilindro(t2, 0.2, 0.2, 0.08, "#8a2f2f", 0, 0.78, 0, 16); cilindro(t2, 0.03, 0.03, 0.75, "#333", 0, 0.38, 0, 6); cilindro(t2, 0.2, 0.2, 0.02, "#333", 0, 0.01, 0, 16); t2.position.set(-3.6 + i * 1.3, 0, -1.4); escena.add(t2); }
    // botellas y baldas
    for (let k = 0; k < 2; k++) { caja(escena, 4.6, 0.05, 0.3, "#a8744f", -1, 1.75 + k * 0.55, h.dims.zF + 0.25);
      for (let i = 0; i < 18; i++) { const c = ["#2f6b3a", "#7a3b1f", "#c9a24a", "#3a5f8c", "#e9e4d6"][Math.floor(rnd() * 5)];
        const bot = cilindro(escena, 0.06, 0.07, 0.32, liso(c, { transparent: true, opacity: 0.85, roughness: 0.2 }), -3.1 + i * 0.24, 1.94 + k * 0.55, h.dims.zF + 0.25, 10); cilindro(escena, 0.02, 0.03, 0.1, c, bot.position.x, bot.position.y + 0.21, bot.position.z, 8); } }
    // neón
    const neon = cartel(escena, "El Repetidor", -1, 3.25, h.dims.zF + 0.12, 0, { w: 2.6, h: 0.6, fondo: "#1a0f0a", color: "#ffb347", fuente: "italic bold 140px Georgia, serif", brillo: 1.6, neon: true });
    animados.push((t) => { neon.material.emissiveIntensity = (t % 7 > 6.7 && t % 0.2 > 0.1) ? 0.3 : 1.6; });
    // tele con fútbol
    const futbol = lienzo(640, 360, (ctx, w, hh) => { ctx.fillStyle = "#2f8f4f"; ctx.fillRect(0, 0, w, hh); for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? "#2a8448" : "#33975a"; ctx.fillRect(i * 80, 0, 80, hh); } ctx.strokeStyle = "#e9f5ec"; ctx.lineWidth = 4; ctx.strokeRect(20, 20, w - 40, hh - 40); ctx.beginPath(); ctx.moveTo(w / 2, 20); ctx.lineTo(w / 2, hh - 20); ctx.stroke(); ctx.beginPath(); ctx.arc(w / 2, hh / 2, 50, 0, 7); ctx.stroke(); });
    const tele = new T.Group(); caja(tele, 1.5, 0.9, 0.08, "#111", 0, 0, 0); const pt = pantalla(tele, 1.42, 0.82, futbol, 0, 0, 0.045, 0, 1.2);
    tele.position.set(3.9, 2.6, -2.8); tele.rotation.y = -0.6; escena.add(tele);
    animados.push((t) => { pt.material.emissiveIntensity = 1.0 + Math.sin(t * 7) * 0.08 + (Math.sin(t * 1.3) > 0.97 ? 0.4 : 0); });
    // lámparas cálidas
    [-3.2, -1, 1.2].forEach((x) => lampara(escena, x, 3.5, -1.4, "#ffb870", 10, 7)); lampara(escena, 3.2, 3.5, 0.2, "#ffb870", 8, 7);
    // mesa con cañas
    const mm = mesa(escena, 3.4, -0.4, 1.0, 1.0, "#7a4a2a"); silla(escena, 3.4, 0.3, PI, "#5a3a26"); silla(escena, 4.1, -0.4, -PI / 2, "#5a3a26");
    [[3.25, -0.5], [3.55, -0.3]].forEach(([x, z]) => { cilindro(escena, 0.045, 0.04, 0.18, liso("#f2c230", { transparent: true, opacity: 0.85, roughness: 0.1 }), x, 0.87, z, 12); cilindro(escena, 0.046, 0.046, 0.04, "#fffdf6", x, 0.98, z, 12); });
    b.empezar(); return b;
  }

  // ------------------------------------------------------------ almacén de Telemicro
  function almacen(cont) {
    const b = base(cont, { fondo: "#b7c0c8", niebla: "#b7c0c8", nieblaD: [10, 34], fov: 52, cam: [0.5, 1.8, 7.5], mira: [-0.3, 1.6, -2], respira: 0.04 });
    const { escena, animados } = b;
    luzInterior(escena, { amb: "#eef2f6", ambF: 0.7, sol: "#fffaf0", solPos: [2, 12, -2], solF: 1.4, area: 14 });
    habitacion(escena, { ancho: 16, fondo: 22, alto: 7, pared: "#c7ced6", lateral: "#bcc4cc", suelo: "#8f969c", techo: "#9aa3ab", zocalo: "#e0b23a" });
    const naranja = liso("#d4782f", { roughness: 0.6 }), azul = liso("#2f5f9f", { roughness: 0.6 });
    const rellenoCajas = (g, y, w, alto) => { let x = -w / 2 + 0.1; while (x < w / 2 - 0.4) { const a = 0.4 + rnd() * 0.5, hh = alto * (0.5 + rnd() * 0.4); caja(g, a, hh, 0.36, ["#c8b48e", "#b89f78", "#d9c6a0"][Math.floor(rnd() * 3)], x + a / 2, y + hh / 2, 0); x += a + 0.05; } };
    [-6, -2.5, 3.5].forEach((z, i) => {
      [-5.5, 5.5].forEach((x) => { const e = new T.Group();
        [[-1.4], [1.4]].forEach(([dx]) => caja(e, 0.1, 4.2, 0.9, azul, dx, 2.1, 0));
        for (let k = 0; k < 4; k++) { caja(e, 3, 0.1, 1, naranja, 0, 0.3 + k * 1.3, 0); if (k < 3) rellenoCajas(e, 0.36 + k * 1.3, 2.8, 1.1); }
        e.position.set(x, 0, z); e.rotation.y = x < 0 ? PI / 2 : -PI / 2; escena.add(e); });
    });
    // antenas embaladas en palés
    const perfil = []; for (let i = 0; i <= 10; i++) { const x = 0.6 * i / 10; perfil.push(new T.Vector2(x, (x * x) / 1.1)); }
    [[-1.4, -0.6], [0.4, -1.2], [1.8, 0.2], [-0.3, 1.2]].forEach(([x, z], i) => {
      caja(escena, 1.3, 0.14, 1.1, "#a07a4a", x, 0.07, z);
      const pl = new T.Mesh(new T.LatheGeometry(perfil, 24), liso("#eef1f4", { roughness: 0.5, side: T.DoubleSide })); pl.rotation.x = i % 2 ? -PI / 2.4 : -PI / 2; pl.position.set(x, 0.75, z); pl.castShadow = true; escena.add(pl);
      pl.rotation.set(PI / 2 - 0.35 - (i % 2) * 0.2, (i - 1.5) * 0.35, 0); pl.position.y = 0.85;
      const pie = cilindro(escena, 0.05, 0.05, 0.6, "#888", x, 0.45, z, 6);
    });
    cartel(escena, "TELEMICRO", 0, 5.2, -10.85, 0, { w: 5, h: 1.25, fondo: "#2f5f9f", color: "#ffffff", fuente: "bold 150px sans-serif", brillo: 0.6 });
    // haces de luz de los lucernarios
    const haz = new T.MeshBasicMaterial({ color: "#fff6dd", transparent: true, opacity: 0.08, depthWrite: false, side: T.DoubleSide });
    const hazes = [-3, 1.5, 5].map((x) => { const m = new T.Mesh(new T.CylinderGeometry(0.6, 1.8, 7, 12, 1, true), haz.clone()); m.position.set(x, 3.5, -3); escena.add(m); return m; });
    animados.push((t) => hazes.forEach((m, i) => { m.material.opacity = 0.06 + Math.sin(t * 0.4 + i) * 0.02; }));
    const polvo = particulas(escena, 200, [-6, 6], [0.3, 6], [-8, 3], "#fffaf0", 0.04, 0.45);
    animados.push((t, dt) => polvo.flotar(t, dt, 0.05));
    b.empezar(); return b;
  }

  // ------------------------------------------------------------ Diputación (reunión y gabinete de crisis)
  function reunion(cont) {
    const b = base(cont, { fondo: "#d8d0c4", niebla: null, fov: 50, cam: [0.2, 1.75, 6.6], mira: [-0.2, 1.3, 0], respira: 0.04 });
    const { escena, animados } = b;
    luzInterior(escena, { solPos: [4, 6, -9], solF: 1.5 });
    const h = habitacion(escena, { pared: "#efe9e1", lateral: "#e6dfd4", suelo: "#6d5a44", ventana: [3.3, 1.8, 2.6, 1.7] });
    // pantalla de pruebas de aceptación
    const pr = lienzo(1024, 600, (ctx, w, hh) => {
      ctx.fillStyle = "#fdfbf6"; ctx.fillRect(0, 0, w, hh); ctx.fillStyle = "#2d3748"; ctx.font = "bold 60px sans-serif"; ctx.fillText("Pruebas de aceptación", 60, 100);
      [["Vano 1", 0.95, "#48bb78"], ["Vano 5", 0.8, "#48bb78"], ["Secundarios", 0.62, "#f6ad55"], ["Respaldo", 0.4, "#f6ad55"]].forEach(([n, v, c], i) => {
        ctx.fillStyle = "#4a5568"; ctx.font = "36px sans-serif"; ctx.fillText(n, 60, 200 + i * 100); ctx.fillStyle = "#e2e8f0"; ctx.fillRect(330, 168 + i * 100, 620, 44); ctx.fillStyle = c; ctx.fillRect(330, 168 + i * 100, 620 * v, 44); });
    });
    const tv = new T.Group(); caja(tv, 3.1, 1.85, 0.08, "#1a1d22", 0, 0, 0); pantalla(tv, 3.0, 1.75, pr, 0, 0, 0.045, 0, 0.8);
    tv.position.set(-1.3, 1.75, h.dims.zF + 0.16); escena.add(tv);
    // escudo / estandarte de la Diputación (ficticio)
    const est = lienzo(256, 512, (ctx, w, hh) => { ctx.fillStyle = "#2f7d6d"; ctx.fillRect(0, 0, w, hh); ctx.fillStyle = "#f2c230"; ctx.beginPath(); ctx.moveTo(w / 2, 120); ctx.lineTo(w - 50, 170); ctx.lineTo(w - 60, 300); ctx.lineTo(w / 2, 370); ctx.lineTo(60, 300); ctx.lineTo(50, 170); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "bold 30px Georgia"; ctx.textAlign = "center"; ctx.fillText("DIPUTACIÓN", w / 2, 440); ctx.fillText("SIERRA ALTA", w / 2, 480); });
    const ban = pantalla(escena, 0.8, 1.6, est, -h.dims.W / 2 + 0.6, 1.5, -2.6, 0.5, 0.1);
    cilindro(escena, 0.03, 0.03, 2.6, "#b08d3a", -h.dims.W / 2 + 0.25, 1.3, -2.8, 8, { metalness: 0.7, roughness: 0.3 });
    // mesa ovalada y sillas
    const mesaO = new T.Mesh(new T.CylinderGeometry(1, 1, 0.08, 40), liso("#5a3f2a", { roughness: 0.4 })); mesaO.scale.set(2.6, 1, 0.9); mesaO.position.set(0, 0.76, 0.4); mesaO.castShadow = mesaO.receiveShadow = true; escena.add(mesaO);
    cilindro(escena, 0.25, 0.4, 0.72, "#3a2a1c", -1.2, 0.36, 0.4, 12); cilindro(escena, 0.25, 0.4, 0.72, "#3a2a1c", 1.2, 0.36, 0.4, 12);
    for (let i = 0; i < 6; i++) { const a = PI + (i / 5) * PI; silla(escena, Math.cos(a) * 2.5, 0.4 + Math.sin(a) * 1.15 - 0.2, -a - PI / 2, "#1f2a44"); }
    for (let i = 0; i < 4; i++) { const a = (i + 0.5) / 4 * PI; silla(escena, Math.cos(a) * 2.2, 0.4 + Math.sin(a) * 1.25, -a + PI / 2, "#1f2a44"); }
    papeles(escena, -0.8, 0.81, 0.2, 4); papeles(escena, 0.9, 0.81, 0.5, 3);
    [[-0.3, 0.6], [0.4, 0.2], [1.4, 0.6]].forEach(([x, z]) => cilindro(escena, 0.035, 0.03, 0.12, liso("#e6f2ff", { transparent: true, opacity: 0.6, roughness: 0.05 }), x, 0.86, z, 10));
    lampara(escena, -0.9, 3.2, 0.4, "#fff1d6", 4, 6); lampara(escena, 0.9, 3.2, 0.4, "#fff1d6", 4, 6);
    planta(escena, 4.5, -2.4, 1.2);
    b.empezar(); return b;
  }

  // ------------------------------------------------------------ centro de control de la red
  function control(cont) {
    const b = base(cont, { fondo: "#0d1219", niebla: null, fov: 50, cam: [0.2, 1.7, 6.6], mira: [0, 1.6, 0], respira: 0.04, exposicion: 1.2 });
    const { escena, animados } = b;
    escena.add(new T.HemisphereLight("#9fbfe6", "#1a222d", 1.1));
    const h = habitacion(escena, { pared: "#3a4a5e", lateral: "#334256", suelo: "#1e2631", techo: "#18202b", zocalo: "#3b4f68", techoLuz: 0.25 });
    lampara(escena, -2, 3.0, 1.2, "#cfe3ff", 5, 7); lampara(escena, 2, 3.0, 1.2, "#cfe3ff", 5, 7);
    // videowall con la red en árbol (9 emplazamientos, 8 vanos)
    const nodos = { D: [120, 300], P: [420, 180], L: [330, 430], R: [480, 470], F: [600, 360], V: [720, 170], N: [880, 120], U: [900, 300], C: [820, 440] };
    const vanos = [["D", "P"], ["P", "L"], ["P", "R"], ["P", "F"], ["P", "V"], ["V", "N"], ["V", "U"], ["V", "C"]];
    const red = lienzo(1024, 560, () => {});
    const pintarRed = (t) => red.redibujar((ctx, w, hh) => {
      ctx.fillStyle = "#08111c"; ctx.fillRect(0, 0, w, hh);
      ctx.strokeStyle = "rgba(79,209,197,.08)"; ctx.lineWidth = 1; for (let x = 0; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, hh); ctx.stroke(); } for (let y = 0; y < hh; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      vanos.forEach(([a, c], i) => { const alerta = i === 4; ctx.strokeStyle = alerta ? (Math.floor(t * 2) % 2 ? "#fc8181" : "#5a2a2a") : "#68d391"; ctx.lineWidth = i === 0 || i === 4 ? 7 : 4; ctx.beginPath(); ctx.moveTo(...nodos[a]); ctx.lineTo(...nodos[c]); ctx.stroke();
        const k = (t * 0.35 + i * 0.13) % 1; ctx.fillStyle = "#e6fffb"; ctx.beginPath(); ctx.arc(nodos[a][0] + (nodos[c][0] - nodos[a][0]) * k, nodos[a][1] + (nodos[c][1] - nodos[a][1]) * k, 4, 0, 7); ctx.fill(); });
      Object.entries(nodos).forEach(([n, [x, y]]) => { ctx.fillStyle = n === "V" ? "#f6ad55" : "#cbd5e0"; ctx.beginPath(); ctx.arc(x, y, n === "P" || n === "V" ? 16 : 11, 0, 7); ctx.fill(); });
      ctx.fillStyle = "#cbd5e0"; ctx.font = "bold 26px sans-serif"; ctx.fillText("RED DE EMERGENCIAS · SIERRA ALTA", 24, 40); ctx.fillText("Pico Rayo", 440, 160); ctx.fillText("Valdehondo", 740, 150);
    });
    pintarRed(0);
    const muro = new T.Group(); caja(muro, 5.4, 2.3, 0.1, "#05080c", 0, 0, 0); pantalla(muro, 5.2, 2.15, red, 0, 0, 0.055, 0, 1.4);
    muro.position.set(0, 1.85, h.dims.zF + 0.2); escena.add(muro);
    const graf = (col) => lienzo(512, 300, (ctx, w, hh) => { ctx.fillStyle = "#0b1622"; ctx.fillRect(0, 0, w, hh); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); for (let x = 0; x < w; x += 8) ctx.lineTo(x, hh / 2 + Math.sin(x * 0.04) * 50 + Math.sin(x * 0.13) * 20); ctx.stroke(); });
    const pl = pantalla(escena, 2.1, 1.25, graf("#4fd1c5"), -4.1, 1.9, -2.2, 0.9, 1.1);
    const pr2 = pantalla(escena, 2.1, 1.25, graf("#f6ad55"), 4.1, 1.9, -2.2, -0.9, 1.1);
    // puestos
    mesa(escena, -1.4, 1.0, 2.4, 0.9, "#2b3442", "#1a1f27"); mesa(escena, 1.6, 1.0, 2.4, 0.9, "#2b3442", "#1a1f27");
    [[-2.1, 0.75], [-0.8, 0.75], [1.0, 0.75], [2.3, 0.75]].forEach(([x, z], i) => monitor(escena, x, 0.78, z, i % 2 ? -0.12 : 0.12, graf(["#68d391", "#4fd1c5", "#fc8181", "#f6ad55"][i]), 0.6));
    silla(escena, -1.4, 1.8, PI, "#222b38"); silla(escena, 1.6, 1.8, PI, "#222b38");
    // luz azulada de pantallas y baliza de alarma
    const lw = new T.PointLight("#4fd1c5", 6, 9, 2); lw.position.set(0, 1.8, -2.2); escena.add(lw);
    const alarma = new T.PointLight("#ff3b2f", 0, 8, 2); alarma.position.set(3.5, 2.8, -1); escena.add(alarma);
    const foco = new T.Mesh(new T.SphereGeometry(0.12, 12, 8), new T.MeshStandardMaterial({ color: "#400", emissive: "#ff2a1a", emissiveIntensity: 0 })); foco.position.copy(alarma.position); escena.add(foco);
    animados.push((t) => { pintarRed(t); const on = Math.floor(t * 2) % 2 === 0; alarma.intensity = on ? 5 : 0; foco.material.emissiveIntensity = on ? 4 : 0.2; });
    b.empezar(); return b;
  }

  // ------------------------------------------------------------ Valdehondo: ayuntamiento y plaza
  function ayuntamiento(cont) {
    const b = base(cont, { cielo1: "#5d9bd3", cielo2: "#f6e6c8", niebla: "#d9e4ea", nieblaD: [60, 300], fov: 48, cam: [3, 2.2, 22], mira: [-1, 4.2, 0], respira: 0.08 });
    const { escena, animados } = b;
    luzExterior(escena, { pos: [40, 50, 30], area: 40, fuerza: 3 });
    const suelo = new T.Mesh(new T.PlaneGeometry(200, 200), mat("#cdbb9c")); suelo.rotation.x = -PI / 2; suelo.receiveShadow = true; escena.add(suelo);
    // empedrado de la plaza
    const plaza = new T.Mesh(new T.CircleGeometry(11, 40), mat("#bba887")); plaza.rotation.x = -PI / 2; plaza.position.set(0, 0.02, 6); plaza.receiveShadow = true; escena.add(plaza);
    const cal = "#f6f1e7", teja = "#b5582f";
    // casa genérica encalada
    const casa = (x, z, w, hh, d, ry) => { const g = new T.Group(); caja(g, w, hh, d, cal, 0, hh / 2, 0); const tej = new T.Mesh(new T.CylinderGeometry(0.01, d * 0.75, 1.2, 4, 1), mat(teja)); tej.rotation.y = PI / 4; tej.scale.set(w / d * 1.05, 1, 1.05); tej.position.y = hh + 0.6; tej.castShadow = true; g.add(tej);
      for (let i = 0; i < Math.floor(w / 1.6); i++) { caja(g, 0.7, 0.9, 0.06, "#3d5a73", -w / 2 + 0.9 + i * 1.6, hh * 0.6, d / 2 + 0.02); caja(g, 0.86, 0.08, 0.12, "#6d4a2a", -w / 2 + 0.9 + i * 1.6, hh * 0.6 - 0.5, d / 2 + 0.05); }
      caja(g, w + 0.02, 0.6, d + 0.02, "#d7c9a8", 0, 0.3, 0).castShadow = false;
      g.position.set(x, 0, z); g.rotation.y = ry || 0; escena.add(g); return g; };
    // ayuntamiento con torre del reloj y balcón
    const ay = new T.Group(); caja(ay, 9, 6, 4, cal, 0, 3, 0); caja(ay, 9.4, 0.5, 4.4, "#e3d6bd", 0, 6.25, 0);
    const torreR = caja(ay, 2.2, 3.5, 2.2, cal, 0, 8.2, 0); const cup = new T.Mesh(new T.ConeGeometry(1.7, 1.6, 4), mat(teja)); cup.rotation.y = PI / 4; cup.position.y = 10.75; cup.castShadow = true; ay.add(cup);
    const reloj = lienzo(256, 256, (ctx) => { ctx.fillStyle = "#fffdf6"; ctx.beginPath(); ctx.arc(128, 128, 120, 0, 7); ctx.fill(); ctx.strokeStyle = "#333"; ctx.lineWidth = 8; ctx.stroke(); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(128, 50); ctx.moveTo(128, 128); ctx.lineTo(180, 150); ctx.stroke(); });
    pantalla(ay, 1.3, 1.3, reloj, 0, 8.4, 1.12, 0, 0.1);
    caja(ay, 3.6, 0.12, 0.9, "#e3d6bd", 0, 3.4, 2.4); for (let i = 0; i < 13; i++) cilindro(ay, 0.03, 0.03, 0.9, "#2d2d2d", -1.7 + i * 0.283, 3.9, 2.8, 6);
    caja(ay, 1.4, 2.4, 0.08, "#5a3a22", 0, 1.2, 2.02); [-3, 3].forEach((x) => { caja(ay, 1, 1.4, 0.06, "#3d5a73", x, 4, 2.02); caja(ay, 1, 1.6, 0.06, "#3d5a73", x, 1.4, 2.02); });
    // banderolas genéricas
    [[-1.2, "#c53030"], [1.2, "#2f855a"]].forEach(([x, c]) => { cilindro(ay, 0.04, 0.04, 2, "#555", x, 4.4, 2.9, 6); const f = new T.Mesh(new T.PlaneGeometry(0.9, 0.55, 8, 1), liso(c, { side: T.DoubleSide })); f.position.set(x + 0.47, 5.1, 2.9); ay.add(f); f.userData.base = f.geometry.attributes.position.array.slice(); animados.push((t) => { const p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x0 = f.userData.base[i * 3]; p.setZ(i, Math.sin(t * 3 + x0 * 5) * 0.06 * (x0 + 0.45)); } p.needsUpdate = true; }); });
    cartel(ay, "AYUNTAMIENTO DE VALDEHONDO", 0, 5.4, 2.05, 0, { w: 5, h: 0.5, fondo: "#f6f1e7", color: "#6d5a44", fuente: "bold 80px Georgia, serif", brillo: 0.05 });
    ay.position.set(0, 0, -6); escena.add(ay);
    casa(-10, -5, 6, 4.5, 5, 0.1); casa(10.5, -5.5, 6, 5, 5, -0.1); casa(-14, 4, 5, 4, 6, 1.4); casa(14, 5, 5, 4.2, 6, -1.5);
    // fuente
    cilindro(escena, 1.6, 1.8, 0.6, "#d8ccb4", 0, 0.3, 6, 24, { flatShading: true }); const agua = cilindro(escena, 1.45, 1.45, 0.05, liso("#5fa6c9", { roughness: 0.1, metalness: 0.2 }), 0, 0.58, 6, 24);
    cilindro(escena, 0.2, 0.3, 1.4, "#d8ccb4", 0, 1.1, 6, 10, { flatShading: true });
    animados.push((t) => { agua.material.color.setHSL(0.55, 0.45, 0.55 + Math.sin(t * 2) * 0.03); });
    // naranjos
    [[-6, 3], [6, 3], [-6, 10], [6, 10]].forEach(([x, z]) => { cilindro(escena, 0.15, 0.2, 1.6, "#6b4a2f", x, 0.8, z, 6, { flatShading: true }); const copa = new T.Mesh(new T.IcosahedronGeometry(1.3, 1), mat("#3f7a3a")); copa.position.set(x, 2.4, z); copa.castShadow = true; escena.add(copa);
      for (let i = 0; i < 7; i++) { const n = new T.Mesh(new T.SphereGeometry(0.09, 6, 4), liso("#f28c28")); const a = rnd() * 6, e = rnd() * 2 - 1; n.position.set(x + Math.cos(a) * 1.2, 2.4 + e, z + Math.sin(a) * 1.2); escena.add(n); } });
    // sierra y torre al fondo
    const ter = terreno(escena, { ancho: 600, fondo: 600, seg: 80, alto: 10, color1: "#8a9b6c", color2: "#a7b585" });
    ter.position.set(0, -2, -150);
    const tw = torre(20, [[17, PI / 2, 2]]); tw.position.set(-35, ter.alturaEn(-35, 90) + 10, -120); tw.scale.setScalar(1.2); escena.add(tw); baliza(animados, tw);
    nubes(escena, animados, 8, 70); cordales(escena);
    // palomas
    const palomas = []; for (let i = 0; i < 5; i++) { const p = new T.Mesh(new T.ConeGeometry(0.12, 0.35, 4), liso("#888")); p.rotation.z = PI / 2; escena.add(p); palomas.push([p, rnd() * 6, 8 + rnd() * 4]); }
    animados.push((t) => palomas.forEach(([p, f, r]) => { const a = t * 0.25 + f; p.position.set(Math.cos(a) * r, 9 + Math.sin(t + f) * 0.5, -4 + Math.sin(a) * r * 0.5); p.rotation.y = -a; }));
    b.empezar(); return b;
  }

  // ------------------------------------------------------------ incendio: puesto de mando avanzado
  function incendio(cont) {
    const b = base(cont, { cielo1: "#3a1a14", cielo2: "#e0782e", niebla: "#7a3f22", nieblaD: [40, 420], fov: 46, cam: [14, 6, 40], mira: [-4, 9, -10], respira: 0.15, exposicion: 1.1 });
    const { escena, animados } = b;
    luzExterior(escena, { sol: "#ff9a4d", fuerza: 2.2, cielo: "#ff9b55", suelo: "#2a1a14", amb: 0.55, pos: [60, 30, -80], area: 80 });
    const ter = terreno(escena, { cima: 6, radioCima: 60, alto: 16, color1: "#4a3a2c", color2: "#5a4634", roca: "#3a2f28" });
    // ladera en llamas al fondo
    const yb = (x, z) => ter.alturaEn(x, z);
    b.fijarCamara([14, yb(14, 40) + 6, 40], [-4, yb(-4, -10) + 9, -10]);
    bosque(escena, ter, animados, [-120, 140, -170, -60], 120, ["#2c3a26", "#253222", "#33402b"]);
    bosque(escena, ter, animados, [20, 120, -40, 30], 30, ["#2c3a26", "#253222", "#33402b"]);
    const llamaTex = difuso("rgba(255,180,60,1)"), humoTex = difuso("rgba(70,55,50,0.9)"), brasaTex = difuso("rgba(255,200,80,1)");
    const fuegos = [];
    for (let i = 0; i < 70; i++) {
      const x = -110 + rnd() * 240, z = -150 + rnd() * 70;
      const s = new T.Sprite(new T.SpriteMaterial({ map: llamaTex, color: rnd() < 0.5 ? "#ff7a2a" : "#ffb347", transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
      const tam = 6 + rnd() * 10; s.scale.set(tam, tam * 1.6, 1); s.position.set(x, yb(x, z) + tam * 0.6, z); escena.add(s); fuegos.push([s, tam, rnd() * 10]);
    }
    animados.push((t) => fuegos.forEach(([s, tam, f]) => { const k = 0.8 + Math.sin(t * 6 + f) * 0.12 + Math.sin(t * 13 + f * 2) * 0.08; s.scale.set(tam * k, tam * 1.6 * (0.9 + (k - 0.8) * 1.5), 1); s.material.opacity = 0.75 + (k - 0.8); }));
    const luzFuego = new T.PointLight("#ff6a1a", 900, 260, 2); luzFuego.position.set(0, 30, -110); escena.add(luzFuego);
    animados.push((t) => { luzFuego.intensity = 800 + Math.sin(t * 9) * 120 + Math.sin(t * 23) * 60; });
    // humo
    const humos = [];
    for (let i = 0; i < 40; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: humoTex, transparent: true, depthWrite: false, opacity: 0.5, fog: false })); escena.add(s); humos.push([s, -100 + rnd() * 220, -140 + rnd() * 60, rnd() * 20, 30 + rnd() * 30]); }
    animados.push((t) => humos.forEach(([s, x, z, f, tam]) => { const k = ((t * 0.06 + f / 20) % 1); s.position.set(x - k * 60, yb(x, z) + 10 + k * 110, z); const e = tam * (0.6 + k * 1.8); s.scale.set(e, e, 1); s.material.opacity = Math.sin(k * PI) * 0.55; }));
    // brasas
    const brasas = [];
    for (let i = 0; i < 70; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: brasaTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); s.scale.set(0.7, 0.7, 1); escena.add(s); brasas.push([s, -60 + rnd() * 120, -110 + rnd() * 80, rnd() * 10, 0.5 + rnd()]); }
    animados.push((t) => brasas.forEach(([s, x, z, f, v]) => { const k = ((t * 0.12 * v + f / 10) % 1); s.position.set(x - k * 30 + Math.sin(t * 3 + f) * 2, 8 + k * 60, z + k * 30); s.material.opacity = 1 - k; }));
    // torre en silueta
    const tw = torre(26, [[23, 0.6, 2.2], [20, 2.6, 1.6]], "#2a2524"); tw.position.set(-14, yb(-14, -8), -8); escena.add(tw); baliza(animados, tw);
    // puesto de mando: carpa, autobomba y conos
    const carpa = new T.Group(); caja(carpa, 4, 0.08, 3, "#c53030", 0, 2.6, 0); [[-1.9, -1.4], [1.9, -1.4], [-1.9, 1.4], [1.9, 1.4]].forEach(([x, z]) => cilindro(carpa, 0.05, 0.05, 2.6, "#ccc", x, 1.3, z, 6));
    caja(carpa, 4, 0.5, 0.06, "#c53030", 0, 2.35, 1.5); mesa(carpa, 0, 0, 1.6, 0.8, "#ddd", "#888");
    carpa.position.set(8, yb(8, 14), 14); carpa.rotation.y = -0.3; escena.add(carpa);
    const camion = new T.Group(); caja(camion, 6, 2.2, 2.4, "#c0281e", 0, 1.6, 0, { roughness: 0.5 }); caja(camion, 2, 2.4, 2.4, "#c0281e", 3.8, 1.7, 0, { roughness: 0.5 }); caja(camion, 1.6, 0.9, 2.42, "#9fc5e8", 4, 2.3, 0, { roughness: 0.1 });
    caja(camion, 6.1, 0.2, 2.45, "#f2e94e", 0, 1.3, 0); [[-2, 1.2], [2, 1.2], [3.8, 1.2], [-2, -1.2], [2, -1.2], [3.8, -1.2]].forEach(([x, z]) => { const r = cilindro(camion, 0.55, 0.55, 0.4, "#1a1a1a", x, 0.55, z, 12); r.rotation.x = PI / 2; });
    const rot = new T.Mesh(new T.BoxGeometry(1.2, 0.2, 0.4), new T.MeshStandardMaterial({ color: "#226", emissive: "#3b82f6", emissiveIntensity: 2 })); rot.position.set(3.8, 3, 0); camion.add(rot);
    const luzAzul = new T.PointLight("#3b82f6", 0, 14, 2); luzAzul.position.set(3.8, 3.4, 0); camion.add(luzAzul);
    camion.position.set(0, yb(0, 18), 18); camion.rotation.y = 0.5; escena.add(camion);
    animados.push((t) => { const on = Math.floor(t * 3) % 2 === 0; rot.material.emissiveIntensity = on ? 4 : 0.3; luzAzul.intensity = on ? 30 : 0; });
    b.empezar(); return b;
  }

  // ------------------------------------------------------------ mapa: la red sobre la sierra
  function mapa(cont) {
    const b = base(cont, { cielo1: "#6fa8d6", cielo2: "#f1e6cf", niebla: "#e3e9e6", nieblaD: [320, 900], fov: 40, cam: [0, 150, 190], mira: [0, 0, -15], respira: 0.8 });
    const { escena, animados } = b;
    luzExterior(escena, { pos: [-120, 160, 80], area: 220, fuerza: 2.6 });
    const ter = terreno(escena, { ancho: 700, fondo: 600, seg: 140, alto: 22, color1: "#93a77a", color2: "#b5c194" });
    const sitios = { D: [-150, 60], P: [-40, -10], L: [-110, -80], R: [-60, 90], F: [30, 70], V: [70, -60], N: [160, -120], U: [180, -10], C: [120, 60] };
    const pos = {};
    Object.entries(sitios).forEach(([n, [x, z]]) => {
      const y = ter.alturaEn(x, z); pos[n] = new T.Vector3(x, y + (n === "P" || n === "V" ? 22 : 14), z);
      const tw = torre(n === "P" || n === "V" ? 20 : 13, []); tw.position.set(x, y, z); tw.scale.setScalar(1.3); escena.add(tw); baliza(animados, tw);
      const halo = new T.Sprite(new T.SpriteMaterial({ map: difuso("rgba(255,255,255,1)"), color: n === "P" || n === "V" ? "#ffb347" : "#ffffff", transparent: true, depthWrite: false, opacity: 0.8 })); halo.scale.set(14, 14, 1); halo.position.copy(pos[n]); escena.add(halo);
    });
    // pueblo de Valdehondo (casitas blancas)
    for (let i = 0; i < 26; i++) { const x = 70 + (rnd() - 0.5) * 30, z = -40 + (rnd() - 0.5) * 22; const c = caja(escena, 3, 2.2, 3, "#f6f1e7", x, ter.alturaEn(x, z) + 1.1, z); const t2 = new T.Mesh(new T.ConeGeometry(2.4, 1.4, 4), mat("#b5582f")); t2.rotation.y = PI / 4; t2.position.set(x, c.position.y + 1.8, z); escena.add(t2); }
    bosque(escena, ter, animados, [-250, 250, -230, 160], 260);
    nubes(escena, animados, 12, 120, 0.85);
    // vanos: líneas con un pulso que viaja
    const vanos = [["D", "P"], ["P", "L"], ["P", "R"], ["P", "F"], ["P", "V"], ["V", "N"], ["V", "U"], ["V", "C"]];
    const pulsos = [];
    vanos.forEach(([a, c], i) => {
      const troncal = i === 0 || i === 4;
      const tubo = new T.Mesh(new T.TubeGeometry(new T.LineCurve3(pos[a], pos[c]), 1, troncal ? 0.9 : 0.55, 8, false), new T.MeshBasicMaterial({ color: troncal ? "#e05a47" : "#f6ad55", transparent: true, opacity: 0.85 }));
      escena.add(tubo);
      const p = new T.Mesh(new T.SphereGeometry(troncal ? 2.2 : 1.6, 12, 8), new T.MeshBasicMaterial({ color: "#fffbe8" })); escena.add(p); pulsos.push([p, pos[a], pos[c], rnd()]);
    });
    animados.push((t) => pulsos.forEach(([p, a, c, f]) => { const k = (t * 0.25 + f) % 1; p.position.lerpVectors(a, c, k); }));
    b.empezar(); return b;
  }

  // ------------------------------------------------------------ partículas flotantes (polvo en la luz)
  function particulas(escena, n, rx, ry, rz, color, tam, opac) {
    const g = new T.BufferGeometry(), p = new Float32Array(n * 3), f = [];
    for (let i = 0; i < n; i++) { p[i * 3] = rx[0] + rnd() * (rx[1] - rx[0]); p[i * 3 + 1] = ry[0] + rnd() * (ry[1] - ry[0]); p[i * 3 + 2] = rz[0] + rnd() * (rz[1] - rz[0]); f.push(rnd() * 10); }
    g.setAttribute("position", new T.BufferAttribute(p, 3));
    const pts = new T.Points(g, new T.PointsMaterial({ color, size: tam, transparent: true, opacity: opac, depthWrite: false, map: difuso("rgba(255,255,255,1)") }));
    escena.add(pts);
    pts.flotar = (t, dt, v) => { const a = g.attributes.position; for (let i = 0; i < n; i++) { let y = a.getY(i) + v * dt; if (y > ry[1]) y = ry[0]; a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(t * 0.5 + f[i]) * 0.002); } a.needsUpdate = true; };
    return pts;
  }

  return { obra, oficina, sala, bar, almacen, reunion, control, ayuntamiento, incendio, mapa };
})();
