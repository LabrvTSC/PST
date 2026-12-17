// =====================================================================
// ESCENAS 3D EN TIEMPO REAL (Three.js r159, build clásico, sin módulos)
// Cada escena es una función que recibe un contenedor y devuelve
// { parar() } para liberar recursos al cambiar de escena.
// =====================================================================
const ESCENAS3D = (function () {
  const T = THREE;
  const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();

  function base(cont, opciones) {
    const o = Object.assign({ cielo1: "#9cc7e4", cielo2: "#eaf2f6", niebla: "#dfe9ef", nieblaD: [60, 260] }, opciones);
    const w = cont.clientWidth || 1280, h = cont.clientHeight || 720;
    const r = new T.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.setSize(w, h);
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    r.outputColorSpace = T.SRGBColorSpace;
    r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    r.domElement.className = "lienzo3d";
    cont.appendChild(r.domElement);
    const escena = new T.Scene();
    escena.fog = new T.Fog(o.niebla, o.nieblaD[0], o.nieblaD[1]);
    // cielo: esfera con degradado
    const cieloMat = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { a: { value: new T.Color(o.cielo1) }, b: { value: new T.Color(o.cielo2) } },
      vertexShader: "varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "uniform vec3 a; uniform vec3 b; varying vec3 p; void main(){ float t = clamp(p.y*1.6+0.15,0.0,1.0); gl_FragColor = vec4(mix(b,a,t),1.0); }"
    });
    escena.add(new T.Mesh(new T.SphereGeometry(500, 32, 16), cieloMat));
    const camara = new T.PerspectiveCamera(42, w / h, 0.5, 1200);
    const reloj = new T.Clock();
    const animados = [];
    let vivo = true, id = 0;
    const alRedimensionar = () => {
      const W = cont.clientWidth, H = cont.clientHeight; if (!W || !H) return;
      r.setSize(W, H); camara.aspect = W / H; camara.updateProjectionMatrix();
    };
    window.addEventListener("resize", alRedimensionar);
    const quieto = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function bucle() {
      if (!vivo) return;
      const t = reloj.getElapsedTime();
      animados.forEach((f) => f(t));
      r.render(escena, camara);
      if (!quieto) id = requestAnimationFrame(bucle);
    }
    return {
      r, escena, camara, animados, T,
      empezar() { bucle(); },
      parar() { vivo = false; cancelAnimationFrame(id); window.removeEventListener("resize", alRedimensionar);
        escena.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material) [].concat(m.material).forEach((x) => x.dispose()); });
        r.dispose(); r.domElement.remove(); }
    };
  }

  const mat = (c, extra) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.9, metalness: 0, flatShading: true }, extra));

  function luz(escena, o) {
    o = Object.assign({ sol: "#fff1dc", fuerza: 2.4, cielo: "#bcd9ee", suelo: "#5b6b4a", amb: 0.9, pos: [-60, 90, 50] }, o);
    escena.add(new T.HemisphereLight(o.cielo, o.suelo, o.amb));
    const d = new T.DirectionalLight(o.sol, o.fuerza);
    d.position.set(...o.pos); d.castShadow = true;
    d.shadow.mapSize.set(2048, 2048);
    const c = d.shadow.camera; c.left = -90; c.right = 90; c.top = 90; c.bottom = -90; c.near = 1; c.far = 400;
    d.shadow.bias = -0.0005; d.shadow.normalBias = 0.4;
    escena.add(d);
    return d;
  }

  // Terreno: plano desplazado con suma de ondas (determinista)
  function terreno(escena, o) {
    o = Object.assign({ ancho: 520, fondo: 520, seg: 120, alto: 26, color1: "#7f9468", color2: "#a7b585", roca: "#8d8574" }, o);
    const g = new T.PlaneGeometry(o.ancho, o.fondo, o.seg, o.seg); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position, col = [];
    const c1 = new T.Color(o.color1), c2 = new T.Color(o.color2), cr = new T.Color(o.roca);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const r = Math.hypot(x, z);
      let y = (o.cima || 0) * Math.exp(-Math.pow(r / (o.radioCima || 80), 2))            // cumbre donde está la torre
        + Math.sin(x * 0.018) * Math.cos(z * 0.022) * o.alto * Math.min(1, r / 60)
        + Math.sin(x * 0.051 + 1.3) * Math.sin(z * 0.043) * o.alto * 0.35 * Math.min(1, r / 40)
        + Math.min(45, Math.max(0, -z - 200) * 0.22);                                              // sierra al fondo
      if (r < (o.plano || 0)) y = (o.cima || 0) - 0.5;                               // explanada de la obra
      y += (rnd() - 0.5) * 1.2;
      p.setY(i, y);
      const t = Math.min(1, Math.max(0, (y - (o.cima || 0) * 0.2) / 70));
      const c = c1.clone().lerp(c2, rnd() * 0.5).lerp(cr, Math.max(0, t - 0.55) * 1.6);
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }));
    m.receiveShadow = true; escena.add(m);
    const ray = new T.Raycaster();
    m.alturaEn = (x, z) => { ray.set(new T.Vector3(x, 300, z), new T.Vector3(0, -1, 0)); const h = ray.intersectObject(m)[0]; return h ? h.point.y : 0; };
    return m;
  }

  function pino(escala, color) {
    const g = new T.Group();
    const tronco = new T.Mesh(new T.CylinderGeometry(0.25, 0.35, 2, 6), mat("#5a4030"));
    tronco.position.y = 1; tronco.castShadow = true; g.add(tronco);
    const verde = mat(color || "#3f6b3a");
    [[2.2, 3.2, 2.6], [1.7, 2.8, 4.2], [1.1, 2.2, 5.6]].forEach(([rad, alt, y]) => {
      const c = new T.Mesh(new T.ConeGeometry(rad, alt, 7), verde); c.position.y = y; c.castShadow = true; c.receiveShadow = true; g.add(c);
    });
    g.scale.setScalar(escala);
    return g;
  }

  function bosque(escena, ter, animados, zona, n, semilla) {
    const pinos = [];
    for (let i = 0; i < n; i++) {
      const x = zona[0] + rnd() * (zona[1] - zona[0]), z = zona[2] + rnd() * (zona[3] - zona[2]);
      const p = pino(0.8 + rnd() * 0.9, ["#3f6b3a", "#355e33", "#4a7840"][i % 3]);
      p.position.set(x, ter.alturaEn(x, z) - 0.2, z); p.rotation.y = rnd() * 6;
      escena.add(p); pinos.push([p, rnd() * 6]);
    }
    animados.push((t) => pinos.forEach(([p, f]) => { p.rotation.z = Math.sin(t * 1.3 + f) * 0.025; }));
  }

  // Torre de celosía triangular con antenas parabólicas
  function torre(alto, antenas) {
    const g = new T.Group();
    const acero = mat("#9aa3ad", { metalness: 0.6, roughness: 0.45, flatShading: false });
    const r0 = 2.2, r1 = 0.8;
    const pata = (a, y) => new T.Vector3(Math.cos(a) * (r0 + (r1 - r0) * y / alto), y, Math.sin(a) * (r0 + (r1 - r0) * y / alto));
    const barra = (p, q, grosor) => {
      const d = q.clone().sub(p), l = d.length();
      const b = new T.Mesh(new T.CylinderGeometry(grosor, grosor, l, 5), acero);
      b.position.copy(p).add(q).multiplyScalar(0.5);
      b.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
      b.castShadow = true; g.add(b);
    };
    const angs = [0, 2.094, 4.189], tramos = 8;
    angs.forEach((a) => barra(pata(a, 0), pata(a, alto), 0.14));
    for (let k = 0; k < tramos; k++) {
      const y0 = alto * k / tramos, y1 = alto * (k + 1) / tramos;
      angs.forEach((a, i) => {
        const b = angs[(i + 1) % 3];
        barra(pata(a, y0), pata(b, y1), 0.06); barra(pata(b, y0), pata(a, y1), 0.06); barra(pata(a, y1), pata(b, y1), 0.07);
      });
    }
    (antenas || []).forEach(([y, ang, diam]) => {
      const perfil = []; for (let i = 0; i <= 10; i++) { const x = (diam / 2) * i / 10; perfil.push(new T.Vector2(x, (x * x) / (diam * 0.9))); }
      const plato = new T.Mesh(new T.LatheGeometry(perfil, 28), mat("#eef1f4", { flatShading: false, roughness: 0.5, side: T.DoubleSide }));
      plato.rotation.x = -Math.PI / 2;
      const radomo = new T.Mesh(new T.CylinderGeometry(diam / 2, diam / 2, 0.25, 28), mat("#e3e7ea", { flatShading: false }));
      radomo.rotation.x = Math.PI / 2; radomo.position.z = diam * diam / (diam * 0.9) / 4 + 0.1;
      const soporte = new T.Mesh(new T.BoxGeometry(0.3, 0.3, 1.4), acero); soporte.position.z = -0.7;
      const ant = new T.Group(); ant.add(plato, radomo, soporte);
      plato.castShadow = radomo.castShadow = true;
      const rad = r0 + (r1 - r0) * y / alto + 1.2;
      ant.position.set(Math.cos(ang) * rad, y, Math.sin(ang) * rad);
      ant.rotation.y = -ang + Math.PI / 2;
      g.add(ant);
    });
    // baliza roja en lo alto
    const baliza = new T.Mesh(new T.SphereGeometry(0.35, 12, 8), new T.MeshStandardMaterial({ color: "#ff3b2f", emissive: "#ff2a1a", emissiveIntensity: 2 }));
    baliza.position.y = alto + 0.4; g.add(baliza); g.baliza = baliza;
    return g;
  }

  function caseta(color) {
    const g = new T.Group();
    const cuerpo = new T.Mesh(new T.BoxGeometry(5, 3, 3.6), mat(color || "#d9d4c7")); cuerpo.position.y = 1.5;
    const techo = new T.Mesh(new T.BoxGeometry(5.4, 0.3, 4), mat("#8a8f96")); techo.position.y = 3.15;
    const puerta = new T.Mesh(new T.BoxGeometry(1.1, 2.1, 0.1), mat("#6b7380")); puerta.position.set(-1.2, 1.05, 1.82);
    [cuerpo, techo].forEach((m) => { m.castShadow = true; m.receiveShadow = true; });
    g.add(cuerpo, techo, puerta);
    return g;
  }

  function grua() {
    const g = new T.Group(), amarillo = mat("#f2c230", { roughness: 0.6 });
    const add = (geo, x, y, z) => { const m = new T.Mesh(geo, amarillo); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
    add(new T.BoxGeometry(6, 1.6, 2.6), 0, 1.2, 0);
    add(new T.BoxGeometry(2, 1.6, 2.4), 2.2, 2.6, 0);
    const brazo = add(new T.BoxGeometry(0.7, 22, 0.7), -1, 11, 0); brazo.rotation.z = 0.5; brazo.position.set(-6, 10, 0);
    [[-2, 0.4, 1.4], [2, 0.4, 1.4], [-2, 0.4, -1.4], [2, 0.4, -1.4]].forEach(([x, y, z]) => {
      const rueda = new T.Mesh(new T.CylinderGeometry(0.6, 0.6, 0.5, 12), mat("#222")); rueda.rotation.x = Math.PI / 2; rueda.position.set(x, y, z); g.add(rueda);
    });
    return g;
  }

  function nubes(escena, animados, n, altura) {
    const blanco = new T.MeshLambertMaterial({ color: "#ffffff", emissive: "#c9d6e2", emissiveIntensity: 0.55, flatShading: true, transparent: true, opacity: 0.95, fog: false });
    const grupo = [];
    for (let i = 0; i < n; i++) {
      const c = new T.Group();
      for (let k = 0; k < 5; k++) { const s = new T.Mesh(new T.IcosahedronGeometry(4 + rnd() * 4, 1), blanco); s.position.set(k * 5 - 10, rnd() * 2, rnd() * 4); s.scale.y = 0.6; c.add(s); }
      c.position.set(-200 + rnd() * 400, altura + rnd() * 30, -120 - rnd() * 120);
      escena.add(c); grupo.push([c, 2 + rnd() * 3]);
    }
    animados.push((t) => grupo.forEach(([c, v]) => { c.position.x += v * 0.016; if (c.position.x > 260) c.position.x = -260; }));
  }

  // ------------------------------------------------------------ escena: obra en Pico Rayo
  function obra(cont) {
    const b = base(cont, { cielo1: "#4f8fc9", cielo2: "#f3e3c8", niebla: "#bfd0dc", nieblaD: [160, 700] });
    const { escena, camara, animados } = b;
    luz(escena, { sol: "#ffe2b8", fuerza: 2.8, pos: [-80, 55, 40], amb: 0.75 });
    const ter = terreno(escena, { cima: 30, radioCima: 95, plano: 16, alto: 14, ancho: 900, fondo: 900, seg: 150 });
    const yT = ter.alturaEn(0, 0);
    // explanada de grava
    const grava = new T.Mesh(new T.CircleGeometry(16, 40), mat("#b8ad98")); grava.rotation.x = -Math.PI / 2; grava.position.y = yT + 0.05; grava.receiveShadow = true; escena.add(grava);
    const tw = torre(30, [[27, -0.4, 2.6], [24, 2.3, 2.0], [20, 4.1, 1.4]]);
    tw.position.set(0, yT, 0); escena.add(tw);
    const cas = caseta(); cas.position.set(8, yT, 4); cas.rotation.y = -0.4; escena.add(cas);
    const gr = grua(); gr.position.set(-10, yT, 7); gr.rotation.y = 0.5; escena.add(gr);
    // valla
    const valla = mat("#7d858e", { metalness: 0.5, roughness: 0.5 });
    for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2; if (k > 4 && k < 7) continue;
      const poste = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 2, 5), valla); poste.position.set(Math.cos(a) * 14.5, yT + 1, Math.sin(a) * 14.5); poste.castShadow = true; escena.add(poste); }
    bosque(escena, ter, animados, [22, 90, -70, 30], 55);
    bosque(escena, ter, animados, [-110, -24, -90, 10], 55);
    bosque(escena, ter, animados, [-160, 160, -260, -110], 160);
    nubes(escena, animados, 10, 95);
    // cordales lejanos con perspectiva aérea
    [["#93a9b8", -470, 55], ["#b3c4d1", -560, 75]].forEach(([c, z, h]) => {
      for (let k = -6; k <= 6; k++) { const hh = h + rnd() * 35;
        const m = new T.Mesh(new T.ConeGeometry(hh * 2.6, hh, 8), new T.MeshLambertMaterial({ color: c, flatShading: true, fog: false }));
        m.position.set(k * 120 + rnd() * 50, hh / 2 - 10, z + rnd() * 40); m.rotation.y = rnd() * 3; m.scale.z = 0.6; escena.add(m); }
    });
    animados.push((t) => {
      tw.baliza.material.emissiveIntensity = (Math.sin(t * 3) > 0.6) ? 3 : 0.4;
      camara.position.set(34 + Math.sin(t * 0.06) * 5, yT + 8 + Math.sin(t * 0.09) * 0.8, 46 + Math.cos(t * 0.06) * 3);
      camara.lookAt(-2, yT + 15, -4);
    });
    b.empezar();
    return b;
  }

  return { obra };
})();
