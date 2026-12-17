// =====================================================================
// ENLACE CRÍTICO · MOTOR (todos los actos)
// Agenda semanal, lugares, conversaciones, duelos, minijuego, cuaderno,
// tablero de deducción y cierre de cada acto. No guarda ni envía datos.
// =====================================================================
(function () {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const val = (x, a) => (typeof x === "function" ? x(a) : x);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  let G = null;
  let pendiente = null; // { tipo: "duelo" | "minijuego", id }
  const ACT = () => ACTOS[G.acto];

  // ------------------------------------------------------------ estado y API para los guiones
  function nuevaPartida(nombre) {
    G = { nombre: nombre || "Álex", acto: 0, semana: 1, franja: 0, flags: {}, args: [], pistas: [], deducciones: {},
          conf: {}, registro: [], duelos: {}, inicio: Date.now(), _vistos: 0 };
    window.__estado = () => G;
  }
  const A = {
    f: (k) => G.flags[k],
    set: (k, v) => { G.flags[k] = v; },
    arg: (id, silencio) => { if (!G.args.includes(id)) { G.args.push(id); if (!silencio) { aviso("Nuevo argumento en el cuaderno", "arg"); anotar("argumento", id); } } },
    quitarArg: (id) => { G.args = G.args.filter((x) => x !== id); },
    tiene: (id) => G.args.includes(id),
    pista: (id, silencio) => { if (!G.pistas.includes(id)) { G.pistas.push(id); if (!silencio) { aviso("Nueva pista: " + PISTAS[id].titulo, "pista"); anotar("pista", id); } } },
    tienePista: (id) => G.pistas.includes(id),
    deduccionCorrecta: (id) => { const d = DEDUCCIONES.find((x) => x.id === id); return d && G.deducciones[id] !== undefined && d.opciones[G.deducciones[id]].correcta; },
    conf: (p, d) => { G.conf[p] = (G.conf[p] || 0) + d; },
    confianza: (p) => G.conf[p] || 0,
    duelo: (id) => { pendiente = { tipo: "duelo", id }; },
    minijuego: (id) => { pendiente = { tipo: "minijuego", id }; },
    nombre: () => G.nombre
  };
  window.__A = A; // para pruebas
  const txt = (t) => String(val(t, A)).replace(/\{nombre\}/g, G ? G.nombre : "Álex").replace(/\{lucia\}/g, () => val(PERSONAJES.lucia.nombre, A));
  function anotar(tipo, detalle) {
    G.registro.push({ acto: ACT() ? ACT().numero : "", semana: semanaHistoria(), franja: nomFranja(G.franja), tipo, detalle, t: Math.round((Date.now() - G.inicio) / 1000) });
  }
  // Nombre de la franja (un acto puede tener las suyas) y mes de una semana:
  // la semana 1 empieza el lunes 1 de febrero.
  const nomFranja = (f) => ((ACT() && ACT().franjas) || FRANJAS)[f] || "";
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const mesDe = (sem) => MESES[new Date(2027, 1, 1 + 7 * (sem - 1)).getMonth()];
  const semanaHistoria = () => (ACT() ? ACT().semanaInicio + Math.min(G.semana, ACT().semanas) - 1 : G.semana);

  // ------------------------------------------------------------ escenarios
  // Prioridad: imagen de arte/ (ARTE) > escena 3D en tiempo real (ESCENAS3D) > SVG.
  let escena3d = null;
  const hayWebGL = (() => { try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); } catch (e) { return false; } })();
  function ponerEscena(id) {
    if (escena3d) { try { escena3d.parar(); } catch (e) { /* nada */ } escena3d = null; }
    const cont = $("#escena");
    const conImagen = (ARTE.escenarios || []).includes(id);
    if (!conImagen && hayWebGL && typeof ESCENAS3D !== "undefined" && ESCENAS3D[id]) {
      cont.innerHTML = "";
      try { escena3d = ESCENAS3D[id](cont); return; } catch (e) { escena3d = null; console.warn("Escena 3D no disponible:", id, e); if (!G || !G.flags._aviso3d) { if (G) G.flags._aviso3d = true; setTimeout(() => aviso("No se ha podido cargar el escenario 3D: se muestra el dibujo.", "info"), 300); } }
    }
    cont.innerHTML = ESCENARIOS[id] || "";
  }

  // ------------------------------------------------------------ avisos
  function aviso(texto, tipo) {
    const d = document.createElement("div");
    d.className = "aviso " + (tipo || "");
    d.textContent = texto;
    $("#avisos").appendChild(d);
    setTimeout(() => d.classList.add("fuera"), 3400);
    setTimeout(() => d.remove(), 4000);
    pintarCabecera();
  }

  // ------------------------------------------------------------ retratos
  // Si hay render 3D del personaje (ARTE en escenarios.js) se usa la imagen de la
  // expresión pedida (o la neutral); si no, el dibujo SVG provisional.
  function cara(id, clase, expr) {
    const p = PERSONAJES[id]; if (!p || id === "narrador") return "";
    const clave = id === "lucia" && sinLucia(A) ? "sergio" : id;
    const hay = (ARTE.personajes || {})[clave] || [];
    const e = hay.includes(expr) ? expr : hay.includes("neutral") ? "neutral" : null;
    if (e) {
      const habla = hay.includes(e + "_habla") ? `<img class="r-habla" src="arte/personajes/${clave}/${e}_habla.webp" alt="">` : "";
      return `<div class="cara render ${clase || ""}" title="${esc(txt(p.nombre))}"><img class="r-base" src="arte/personajes/${clave}/${e}.webp" alt="${esc(txt(p.nombre))}">${habla}</div>`;
    }
    return `<div class="cara ${clase || ""}" title="${esc(txt(p.nombre))}">${dibujarPersonaje(clave, p.color)}</div>`;
  }

  // ------------------------------------------------------------ diálogo
  let cola = [], alFin = null, escribiendo = null;
  function decir(lineas, fin) { if (escribiendo) { clearInterval(escribiendo.t); escribiendo = null; } cola = (val(lineas, A) || []).slice(); alFin = fin; siguiente(); }
  // Texto letra a letra; un clic durante la escritura lo completa.
  function terminarEscritura() {
    if (!escribiendo) return false;
    clearInterval(escribiendo.t); $("#texto").textContent = escribiendo.texto; $("#retrato").classList.remove("habla");
    escribiendo = null; return true;
  }
  function escribir(texto) {
    const el = $("#texto"); el.textContent = "";
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = texto; return; }
    let i = 0; $("#retrato").classList.add("habla");
    escribiendo = { texto, t: setInterval(() => {
      i += 2; el.textContent = texto.slice(0, i);
      if (i >= texto.length) terminarEscritura();
    }, 22) };
  }
  function siguiente() {
    if (terminarEscritura()) return;
    if (!cola.length) { $("#dialogo").classList.add("oculto"); const f = alFin; alFin = null; f && f(); return; }
    const [quien, t, expr] = cola.shift(); // expr opcional: "enfado", "contento"...
    const p = PERSONAJES[quien] || PERSONAJES.narrador;
    const d = $("#dialogo");
    d.classList.remove("oculto"); d.classList.toggle("narrador", quien === "narrador"); d.classList.toggle("propio", quien === "yo");
    $("#retrato").innerHTML = cara(quien, "", expr);
    $("#nombre").textContent = txt(p.nombre);
    $("#rol").textContent = txt(p.rol);
    escribir(txt(t));
  }

  // ------------------------------------------------------------ cabecera
  function pintarCabecera() {
    if (!G || !ACT()) return;
    const ac = ACT();
    $("#cab-tiempo").textContent = `Acto ${ac.numero} · Semana ${semanaHistoria()} (${mesDe(semanaHistoria())}) · ${nomFranja(G.franja)}`;
    const huecos = [];
    for (let s = 1; s <= ac.semanas; s++) for (let f = 0; f < 3; f++) {
      const pasado = s < G.semana || (s === G.semana && f < G.franja), ahora = s === G.semana && f === G.franja;
      huecos.push(`<i class="${pasado ? "pasado" : ahora ? "ahora" : ""} ${f === 2 ? "noche" : ""}" title="Semana ${ac.semanaInicio + s - 1}, ${nomFranja(f)}"></i>`);
    }
    $("#agenda").style.gridTemplateColumns = `repeat(${ac.semanas * 3}, .9em)`;
    $("#agenda").innerHTML = huecos.join("");
    $("#cab-objetivos").innerHTML = ac.objetivos.map((o, i) => {
      const h = o.pasos.filter((p) => p.hecho(A)).length;
      return `<span class="obj-c ${h === o.pasos.length ? "hecho" : ""}" title="${esc(o.titulo)}">${esc((typeof OBJ_CORTOS !== "undefined" && OBJ_CORTOS[o.id]) || String(i + 1))} ${h}/${o.pasos.length}</span>`;
    }).join("");
    $("#btn-cuaderno").classList.toggle("nuevo", G.args.length + G.pistas.length > G._vistos);
  }

  // ------------------------------------------------------------ mapa
  function mostrarMapa() {
    limpiar();
    ponerEscena("mapa");
    $("#lugar-titulo").textContent = "¿Adónde vas?";
    const cards = Object.entries(ACT().lugares).map(([id, L]) => {
      const abierto = L.franjas.includes(G.franja) && (!L.cond || L.cond(A));
      const quien = L.personajes.map((p) => cara(p, "mini")).join("");
      const cuando = L.cond && !L.cond(A) ? (L.cerradoTexto || "Todavía no") : L.franjas.includes(2) && L.franjas.length === 1 ? "Solo después del trabajo" : L.franjas.length === 3 ? "Siempre" : "Mañana y tarde";
      return `<button class="lugar ${abierto ? "" : "cerrado"}" data-id="${id}" ${abierto ? "" : "disabled"}>
        <span class="l-nombre">${esc(L.nombre)}</span><span class="l-desc">${esc(txt(L.descripcion))}</span>
        <span class="l-caras">${quien}</span><span class="l-cuando">${abierto ? "Abierto ahora" : esc(cuando)}</span></button>`;
    }).join("");
    $("#capa").innerHTML = `<div class="mapa" style="grid-template-columns:repeat(${Math.min(4, Object.keys(ACT().lugares).length)},minmax(0,1fr))">${cards}</div>
      <div class="mapa-pie"><button id="btn-esperar" class="btn-sec">Dejar pasar esta franja</button></div>`;
    $$(".lugar").forEach((b) => (b.onclick = () => mostrarLugar(b.dataset.id)));
    $("#btn-esperar").onclick = () => { anotar("espera", ""); avanzar(); };
    pintarCabecera();
  }

  // ------------------------------------------------------------ lugar
  let lugarActual = null;
  function objetosAqui() { return (ACT().objetos || []).filter((o) => (o.lugar || "oficina") === lugarActual && (!o.cond || o.cond(A))); }
  function mostrarLugar(id) {
    limpiar(); lugarActual = id;
    const L = ACT().lugares[id];
    ponerEscena(L.escenario);
    $("#lugar-titulo").textContent = L.nombre;
    const visibles = L.personajes.filter((p) => !L.presente || L.presente(p, A));
    const n = visibles.length;
    const pers = visibles.map((p, i) => {
      const disp = temasDisponibles(p).length;
      const x = n === 1 ? 66 : 54 + i * (32 / Math.max(1, n - 1));
      return `<button class="persona ${disp ? "" : "sin-temas"}" data-p="${p}" style="left:${x}%">${cara(p, "grande")}
        <span class="p-nombre">${esc(txt(PERSONAJES[p].nombre))}</span>${disp ? `<span class="p-temas">${disp} tema${disp > 1 ? "s" : ""}</span>` : ""}</button>`;
    }).join("");
    // Documentos en una columna ordenada: nunca se solapan, en ninguna pantalla.
    const listaObjs = objetosAqui().map((o) => `<button class="objeto ${G.flags["visto_" + o.id] ? "visto" : ""}" data-o="${o.id}"><span>${o.icono}</span>${esc(o.etiqueta)}</button>`).join("");
    const objs = listaObjs ? `<div class="objetos" aria-label="Documentos">${listaObjs}</div>` : "";
    $("#capa").innerHTML = `${objs}${pers}
      <div class="lugar-pie">${objs ? `<span class="nota">Mirar documentos no gasta tiempo.</span>` : ""}
      <button id="btn-volver" class="btn-sec">← Volver al mapa</button></div>`;
    $$(".persona").forEach((b) => (b.onclick = () => reunion(b.dataset.p)));
    $$(".objeto").forEach((b) => (b.onclick = () => mirarObjeto(b.dataset.o)));
    $("#btn-volver").onclick = mostrarMapa;
    pintarCabecera();
    lanzarGuia();
  }

  // ------------------------------------------------------------ orientación: guía, "¿Qué hago?" y explicaciones
  // Nada de esto se guarda: la guía sale una vez por visita a la página.
  const SIN_GUIA = /[?&]singuia\b/.test(location.search);
  let guiaVista = SIN_GUIA, explicado = {};
  function explicar(clave, despues) {
    if (SIN_GUIA || explicado[clave] || typeof EXPLICACIONES === "undefined") { despues && despues(); return; }
    explicado[clave] = true;
    const [t, h] = EXPLICACIONES[clave];
    dialogoInfo(t, h, despues);
  }
  function dialogoInfo(titulo, html, despues) {
    $("#ayuda-titulo").textContent = titulo; $("#ayuda-texto").innerHTML = html;
    $("#ayuda-completa").classList.remove("oculto");
    $("#ayuda-cerrar").onclick = () => { $("#ayuda-completa").classList.add("oculto"); despues && despues(); };
  }
  function lanzarGuia() {
    if (guiaVista || typeof GUIA_PASOS === "undefined") return;
    const libre = () => $("#dialogo").classList.contains("oculto") && $("#opciones").classList.contains("oculto") && $("#capa .persona");
    if (!libre()) { setTimeout(lanzarGuia, 500); return; }
    guiaVista = true;
    const pasos = GUIA_PASOS.filter(([sel]) => $(sel));
    const g = $("#guia"), foco = g.querySelector(".guia-foco"), bur = g.querySelector(".guia-bocadillo");
    let k = 0;
    const pinta = () => {
      if (k >= pasos.length || !$(pasos[k][0])) { g.classList.add("oculto"); return; }
      const [sel, tit, txt] = pasos[k];
      const m = $("#marco").getBoundingClientRect(), r = $(sel).getBoundingClientRect();
      const x = r.left - m.left, y = r.top - m.top, pad = 6;
      Object.assign(foco.style, { left: x - pad + "px", top: y - pad + "px", width: r.width + 2 * pad + "px", height: r.height + 2 * pad + "px" });
      g.querySelector(".guia-tit").textContent = tit; g.querySelector(".guia-txt").textContent = txt;
      g.querySelector(".guia-num").textContent = `${k + 1} de ${pasos.length}`;
      g.querySelector(".guia-sig").textContent = k === pasos.length - 1 ? "¡A jugar!" : "Siguiente";
      // el bocadillo va donde haya sitio: debajo si el elemento está arriba, encima si está abajo
      const ancho = Math.min(m.width * 0.42, 340);
      let bx = Math.min(Math.max(8, x + r.width / 2 - ancho / 2), m.width - ancho - 8);
      bur.style.width = ancho + "px"; bur.style.left = bx + "px";
      if (y + r.height / 2 < m.height / 2) { bur.style.top = y + r.height + pad + 10 + "px"; bur.style.bottom = ""; }
      else { bur.style.bottom = m.height - y + pad + 10 + "px"; bur.style.top = ""; }
      g.classList.remove("oculto");
      // si no cabe arriba ni abajo, se pone al lado del elemento
      const h = bur.offsetHeight, top = bur.offsetTop;
      if (top < 4 || top + h > m.height - 4) {
        bur.style.bottom = ""; bur.style.top = Math.max(4, Math.min(y, m.height - h - 4)) + "px";
        bur.style.left = (x + r.width + pad + 10 + ancho < m.width ? x + r.width + pad + 10 : Math.max(8, x - pad - 10 - ancho)) + "px";
      }
    };
    g.querySelector(".guia-sig").onclick = () => { k++; pinta(); };
    g.querySelector(".guia-saltar").onclick = () => g.classList.add("oculto");
    pinta();
  }
  function pasoPendiente(desde) {
    const obs = ACT().objetivos, lista = [];
    obs.forEach((o) => { const i = o.pasos.findIndex((p) => !p.hecho(A) && !(p.fallo && p.fallo(A))); if (i >= 0) lista.push([o, i]); });
    return lista;
  }
  function abrirAyuda() {
    const pend = pasoPendiente();
    if (!pend.length) {
      dialogoInfo("¿Qué hago ahora?", "Ya no te queda nada pendiente en este acto. Puedes seguir hablando con la gente o dejar pasar franjas hasta la reunión final.");
      return;
    }
    let j = 0, nivel = 0;
    const pinta = () => {
      const [o, i] = pend[j], p = o.pasos[i];
      const par = (typeof AYUDAS !== "undefined" && AYUDAS[`${ACT().numero}.${o.id}.${i}`]) || [p.texto, "Revisa la pestaña Objetivos del cuaderno y habla con quien pueda saber algo."];
      const v = (x) => (typeof x === "function" ? x(A) : x);
      const html = `<p class="ay-obj"><b>${esc(o.titulo)}</b> · ${esc(p.texto)}</p><p>💡 ${v(par[0])}</p>`
        + (nivel ? `<p class="ay-concreta">👉 ${v(par[1])}</p>` : "")
        + `<div class="ay-botones">${nivel ? "" : `<button class="btn-sec" id="ay-mas">Dame una pista más concreta</button>`}`
        + (pend.length > 1 ? `<button class="btn-sec" id="ay-otro">Otro objetivo (${j + 1} de ${pend.length})</button>` : "") + `</div>`;
      dialogoInfo("¿Qué hago ahora?", html);
      const mas = $("#ay-mas"); if (mas) mas.onclick = () => { nivel = 1; pinta(); };
      const otro = $("#ay-otro"); if (otro) otro.onclick = () => { j = (j + 1) % pend.length; nivel = 0; pinta(); };
    };
    pinta();
  }
  function mirarObjeto(id) {
    const o = ACT().objetos.find((x) => x.id === id);
    $("#capa").classList.add("oculta");
    decir(o.lineas, () => {
      o.efecto && o.efecto(A); G.flags["visto_" + id] = true; anotar("objeto", id);
      $("#capa").classList.remove("oculta"); mostrarLugar(lugarActual);
    });
  }

  // ------------------------------------------------------------ reuniones
  function temasDisponibles(p) { return ((ACT().temas || {})[p] || []).filter((t) => !t.cond || t.cond(A)); }
  function reunion(p) {
    if (!temasDisponibles(p).length) {
      $("#capa").classList.add("oculta");
      decir([[p, "Ahora mismo no tengo nada nuevo que contarte."]], () => $("#capa").classList.remove("oculta"));
      return;
    }
    let tratados = 0;
    const menu = () => {
      if (pendiente) { const pd = pendiente; pendiente = null; return (pd.tipo === "duelo" ? duelo : minijuego)(pd.id, () => cerrarReunion()); }
      const t = temasDisponibles(p);
      if (!t.length) return cerrarReunion();
      mostrarOpciones(`${txt(PERSONAJES[p].nombre)}: ¿de qué quieres hablar?`,
        t.map((x) => ({ texto: txt(x.etiqueta), accion: () => tratar(x) }))
          .concat(tratados ? [{ texto: "Terminar la reunión", accion: cerrarReunion, sec: true }]
            : [{ texto: "Mejor en otro momento", accion: () => { ocultarOpciones(); $("#capa").classList.remove("oculta"); }, sec: true }]));
    };
    const tratar = (t) => {
      ocultarOpciones(); tratados++; anotar("conversacion", p + ":" + t.id);
      decir(t.lineas, () => {
        const els = val(t.elecciones, A);
        if (els) {
          mostrarOpciones("Tú:", els.map((el) => ({ texto: txt(el.texto), accion: () => {
            ocultarOpciones(); anotar("eleccion", p + ":" + txt(el.texto));
            decir(el.lineas, () => { el.efecto && el.efecto(A); menu(); });
          } })));
        } else { t.efecto && t.efecto(A); menu(); }
      });
    };
    $("#capa").classList.add("oculta");
    menu();
  }
  function cerrarReunion() { ocultarOpciones(); $("#capa").classList.remove("oculta"); avanzar(); }

  function mostrarOpciones(titulo, ops) {
    const o = $("#opciones");
    o.innerHTML = `<div class="op-titulo">${esc(titulo)}</div>` + ops.map((x, i) => `<button class="opcion ${x.sec ? "sec" : ""}" data-i="${i}">${esc(x.texto)}</button>`).join("");
    o.classList.remove("oculto");
    $$("#opciones .opcion").forEach((b) => (b.onclick = () => ops[+b.dataset.i].accion()));
  }
  function ocultarOpciones() { $("#opciones").classList.add("oculto"); $("#opciones").innerHTML = ""; }

  // ------------------------------------------------------------ tiempo
  function avanzar() {
    G.franja++;
    if (G.franja > 2) { G.franja = 0; G.semana++; }
    const avisos = ACT().alAvanzar ? ACT().alAvanzar(A) : [];
    if (G.semana > ACT().semanas) return finalActo();
    transicion(`Semana ${semanaHistoria()} · ${nomFranja(G.franja)}`, () => { avisos.forEach((t) => aviso(t, "info")); mostrarMapa(); });
  }
  function transicion(texto, fin, sub) {
    const t = $("#titular"); t.innerHTML = `<div class="t-titulo">${esc(texto)}</div>${sub ? `<div class="t-sub">${esc(sub)}</div>` : ""}`; t.classList.remove("oculto");
    setTimeout(() => { t.classList.add("oculto"); fin(); }, sub ? 1900 : 1100);
  }

  // ------------------------------------------------------------ duelos
  function duelo(id, fin) {
    if (!SIN_GUIA && !explicado.duelo) return explicar("duelo", () => duelo(id, fin));
    const D = ACT().duelos[id];
    const objeciones = val(D.objeciones, A);
    const propias = objeciones.map((o) => o.correcta).filter((x) => A.tiene(x));
    const ajenas = G.args.filter((x) => !objeciones.some((o) => o.correcta === x)).slice(-1);
    const pool = propias.concat(ajenas);
    let paciencia = D.paciencia, i = 0, fallos = 0;
    limpiar();
    const panel = $("#duelo");
    const pintar = (frase, quien) => {
      panel.innerHTML = `<div class="d-cab"><span class="d-titulo">${esc(D.titulo)}</span>
        <span class="d-paciencia">${esc(D.medidor)}: ${"●".repeat(Math.max(0, paciencia))}${"○".repeat(D.paciencia - Math.max(0, paciencia))}</span></div>
        <div class="d-rival">${cara(quien || D.rival, "grande")}<div class="d-bocadillo"><b>${esc(txt(PERSONAJES[quien || D.rival].nombre))}</b><p>${esc(txt(frase))}</p></div></div>
        <div class="d-progreso">Objeción ${Math.min(i + 1, objeciones.length)} de ${objeciones.length}</div>
        <div class="d-opciones"></div>`;
      panel.classList.remove("oculto");
    };
    const turno = () => {
      if (paciencia <= 0) return terminar(false);
      if (i >= objeciones.length) return terminar(true);
      const ob = objeciones[i];
      pintar(ob.texto, ob.quien);
      const opciones = pool.map((x) => ({ id: x, texto: ARGUMENTOS[x].texto })).concat(D.flojas.map((f) => ({ id: "floja", texto: f })));
      opciones.sort(() => Math.random() - 0.5);
      panel.querySelector(".d-opciones").innerHTML = `<div class="d-ayuda">Elige tu respuesta. Solo aparecen los argumentos que has reunido.</div>` +
        opciones.map((o, k) => `<button class="opcion d-op" data-k="${k}">${esc(txt(o.texto))}</button>`).join("");
      panel.querySelectorAll(".d-op").forEach((b) => (b.onclick = () => {
        const o = opciones[+b.dataset.k];
        const ok = o.id === ob.correcta;
        if (!ok) { paciencia--; fallos++; }
        if (o.id === "floja" && D.alFlojaEspecial && D.alFlojaEspecial[o.texto]) D.alFlojaEspecial[o.texto](A);
        anotar("duelo", `${id}: objeción ${i + 1} → ${ok ? "acierto" : "fallo"}`);
        pintar(ok ? ob.bien : ob.mal, ob.quien);
        panel.querySelector(".d-opciones").innerHTML = `<div class="d-resultado ${ok ? "ok" : "mal"}">${ok ? "¡Argumento certero!" : "No ha funcionado."}</div><button class="btn-principal" id="d-seguir">Continuar</button>`;
        $("#d-seguir").onclick = () => { i++; turno(); };
      }));
    };
    const terminar = (gana) => {
      panel.classList.add("oculto");
      G.duelos[id] = { gana, fallos };
      decir(gana ? val(D.exito, A) : val(D.fracaso, A), () => { (gana ? D.alGanar : D.alPerder)(A, fallos); pintarCabecera(); fin && fin(gana); });
    };
    turno();
  }

  // ------------------------------------------------------------ minijuego: alinear antena
  // Diagrama de radiación de una apertura circular con iluminación (1 - r²):
  // E(u) = 8·J2(u)/u², haz a -3 dB = 72,6·λ/D, primer lóbulo lateral a -24,6 dB.
  function besselJ(n, x) {           // J_n(x) = (1/π) ∫0^π cos(nτ - x·sen τ) dτ, regla de Simpson
    const N = 200, h = Math.PI / N; let sum = 0;
    for (let k = 0; k <= N; k++) { const t = k * h, w = k === 0 || k === N ? 1 : k % 2 ? 4 : 2; sum += w * Math.cos(n * t - x * Math.sin(t)); }
    return sum * h / 3 / Math.PI;
  }
  function patronDB(psiGrados, hazGrados) {
    const Dl = 72.6 / hazGrados;   // D/λ tal que el haz a -3 dB sea el indicado
    const u = Math.PI * Dl * Math.sin(psiGrados * Math.PI / 180);
    if (Math.abs(u) < 1e-6) return 0;
    const e = 8 * besselJ(2, u) / (u * u);
    return Math.max(-40, 20 * Math.log10(Math.abs(e) + 1e-12));
  }
  function minijuego(id, fin) {
    const V = DATOS.v5, grande = A.f("antenas") === "mixto";
    const nominal = nominalV5(A), haz = V.haz[grande ? "mixto" : "pequenas"], tol = DATOS.tolerancia;
    // El apuntamiento real difiere del calculado: brújula y clinómetro tienen error.
    const objAz = Math.round((V.az + (Math.random() * 3 - 1.5)) * 10) / 10;
    const objEl = Math.round((V.el + (Math.random() * 0.8 - 0.4)) * 10) / 10;
    let az = 42.0, el = 0.0;
    const senal = () => {
      const psi = Math.hypot((az - objAz) * Math.cos(el * Math.PI / 180), el - objEl);
      return Math.round((nominal + patronDB(psi, haz)) * 10) / 10;
    };
    const minimo = nominal - 40, maximo = nominal + 2, pct = (x) => Math.max(1, Math.min(100, ((x - minimo) / (maximo - minimo)) * 100));
    limpiar();
    const p = $("#minijuego");
    p.innerHTML = `<div class="m-caja">
      <div class="m-cab"><b>Alineación del vano 5 · Pico Rayo → Valdehondo (20 km, 15 GHz)</b>
        <span>Antenas de ${grande ? "1,2" : "0,6"} m: haz de ${fmt(haz, 2)}° a −3 dB. Apuntamiento calculado: azimut ${fmt(V.az)}°, elevación ${fmt(V.el)}°. La brújula y el clinómetro tienen hasta ±2° de error: guíate por la señal.</span></div>
      <div class="m-cuerpo">
        <div class="m-medidor"><div class="m-valor" id="m-valor"></div><div class="m-barra"><div id="m-rel"></div><i style="left:${pct(nominal - tol)}%"></i></div>
          <div class="m-nota">Nivel nominal calculado: ${fmt(nominal)} dBm. Aceptación: ±${tol} dB, es decir, mejor que ${fmt(nominal - tol)} dBm.</div></div>
        <label>Azimut <span id="m-az"></span><input type="range" id="r-az" min="40" max="55" step="0.1" value="${az}"></label>
        <label>Elevación <span id="m-el"></span><input type="range" id="r-el" min="-6" max="3" step="0.1" value="${el}"></label>
      </div>
      <div class="m-pie"><span class="m-consejo">Paco: "Despacio. Barre primero el azimut. Si encuentras un pico pequeño, ojo, que puede ser un lóbulo lateral."</span><button id="m-fijar" class="btn-principal">Apretar tornillos y fijar</button></div></div>`;
    p.classList.remove("oculto");
    const pintar = () => {
      const s = senal();
      $("#m-valor").textContent = `${fmt(s)} dBm`;
      $("#m-rel").style.width = `${pct(s)}%`;
      $("#m-rel").className = s >= nominal - tol ? "bien" : s >= nominal - 15 ? "medio" : "";
      $("#m-az").textContent = `${fmt(az)}°`; $("#m-el").textContent = `${fmt(el)}°`;
    };
    $("#r-az").oninput = (e) => { az = +e.target.value; pintar(); };
    $("#r-el").oninput = (e) => { el = +e.target.value; pintar(); };
    pintar();
    $("#m-fijar").onclick = () => {
      const s = senal(), perdida = Math.round((nominal - s) * 10) / 10, ok = perdida <= tol;
      A.set("alineacion", ok ? "buena" : "regular"); A.set("perdida_apunt", perdida);
      anotar("minijuego", `${id}: ${s} dBm (nominal ${nominal}, pérdida ${perdida} dB)`);
      p.classList.add("oculto");
      const lineas = ok ? [["paco", `${fmt(s)} dBm, a ${fmt(perdida)} dB del nominal. Eso es una alineación como Dios manda.`]]
        : perdida > 15 ? [["paco", `${fmt(s)} dBm... Estamos ${fmt(perdida)} dB por debajo. Me temo que lo hemos fijado en un lóbulo lateral.`], ["paco", "Funciona, pero con ese margen cualquier cosa lo tumba."]]
        : [["paco", `${fmt(s)} dBm: ${fmt(perdida)} dB por debajo del nominal. Fuera de los ±${tol} dB. Funciona, pero perdemos margen.`]];
      decir(lineas, () => fin && fin(ok));
    };
    window.__antena = { objAz, objEl, nominal, set: (a, e) => { az = a; el = e; pintar(); } };
  }

  // ------------------------------------------------------------ cuaderno
  function abrirCuaderno(pest) {
    G._vistos = G.args.length + G.pistas.length;
    const c = $("#cuaderno");
    const tabs = [["objetivos", "Objetivos"], ["argumentos", "Argumentos"], ["pistas", "Pistas y tablero"], ["personas", "Personas"]];
    pest = pest || "objetivos";
    let cuerpo = "";
    if (pest === "objetivos") {
      cuerpo = `<p class="pie-c">Acto ${ACT().numero}: ${esc(ACT().titulo)}. ${esc(ACT().resumen)}</p>` + ACT().objetivos.map((o) => `<div class="obj"><h3>${esc(o.titulo)}</h3><ul>${o.pasos.map((p) => {
        const h = p.hecho(A), f = p.fallo && p.fallo(A);
        return `<li class="${h ? "hecho" : f ? "fallado" : ""}">${h ? "✔" : f ? "✘" : "○"} ${esc(p.texto)}${p.detalle ? ` <small>(${esc(p.detalle(A))})</small>` : ""}</li>`;
      }).join("")}</ul></div>`).join("");
    } else if (pest === "argumentos") {
      cuerpo = G.args.length ? `<ul class="lista-args">${G.args.slice().reverse().map((x) => `<li><p>${esc(txt(ARGUMENTOS[x].texto))}</p><small>Fuente: ${esc(txt(ARGUMENTOS[x].fuente))}</small></li>`).join("")}</ul>`
        : `<p class="vacio">Todavía no tienes argumentos. Habla con la gente y revisa los documentos.</p>`;
    } else if (pest === "pistas") {
      const hechas = DEDUCCIONES.filter((d) => G.deducciones[d.id] !== undefined);
      cuerpo = `<p class="ayuda-c">Selecciona dos pistas que creas relacionadas para hacer una deducción.</p>
        <div class="tablero">${G.pistas.map((id) => `<button class="pista" data-id="${id}"><b>${esc(PISTAS[id].titulo)}</b><span>${esc(PISTAS[id].texto)}</span></button>`).join("") || `<p class="vacio">Aún no tienes pistas sobre la marcha de Tomás.</p>`}</div>
        ${hechas.length ? `<h3>Deducciones</h3><ul class="deducs">${hechas.map((d) => `<li>${esc(d.opciones[G.deducciones[d.id]].texto)}</li>`).join("")}</ul>` : ""}
        <div id="deduccion"></div>`;
    } else {
      const est = (v) => (v >= 2 ? "Confía en ti" : v >= 1 ? "Bien" : v <= -1 ? "Desconfía" : "Neutral");
      const gente = ["carmen", "javier", "lucia", "paco", "andres", "rosario", "marta", "diputado", "bruno", "elena"];
      cuerpo = `<ul class="personas">${gente.map((p) => `<li>${cara(p, "mini")}<b>${esc(txt(PERSONAJES[p].nombre))}</b><span>${esc(txt(PERSONAJES[p].rol))}</span><em>${est(G.conf[p] || 0)}</em></li>`).join("")}</ul>`;
    }
    c.innerHTML = `<div class="c-caja"><div class="c-cab"><h2>Cuaderno del proyecto</h2><button id="c-cerrar" class="btn-sec">Cerrar</button></div>
      <div class="c-tabs">${tabs.map(([id, n]) => `<button class="c-tab ${id === pest ? "activa" : ""}" data-t="${id}">${n}</button>`).join("")}</div>
      <div class="c-cuerpo">${cuerpo}</div></div>`;
    c.classList.remove("oculto");
    $("#c-cerrar").onclick = () => { c.classList.add("oculto"); pintarCabecera(); };
    $$(".c-tab").forEach((b) => (b.onclick = () => abrirCuaderno(b.dataset.t)));
    if (pest === "pistas") { prepararTablero(); if (G.pistas.length) explicar("tablero"); }
  }
  function prepararTablero() {
    let sel = [];
    $$(".pista").forEach((b) => (b.onclick = () => {
      const id = b.dataset.id;
      sel = sel.includes(id) ? sel.filter((x) => x !== id) : sel.concat(id).slice(-2);
      $$(".pista").forEach((x) => x.classList.toggle("sel", sel.includes(x.dataset.id)));
      const zona = $("#deduccion"); zona.innerHTML = "";
      if (sel.length < 2) return;
      const d = DEDUCCIONES.find((d) => d.pistas.every((p) => sel.includes(p)));
      const avisa = (t) => { zona.innerHTML = `<p class="nada">${t}</p>`; zona.scrollIntoView({ behavior: "smooth", block: "nearest" }); };
      if (!d) return avisa("No ves relación entre estas dos pistas.");
      if (G.deducciones[d.id] !== undefined) return avisa("Ya sacaste una conclusión con estas pistas.");
      zona.innerHTML = `<div class="ded"><b>${esc(d.pregunta)}</b>${d.opciones.map((o, k) => `<button class="opcion" data-k="${k}">${esc(o.texto)}</button>`).join("")}</div>`;
      zona.scrollIntoView({ behavior: "smooth", block: "nearest" });
      zona.querySelectorAll(".opcion").forEach((b2) => (b2.onclick = () => {
        G.deducciones[d.id] = +b2.dataset.k; anotar("deduccion", d.id + ":" + (d.opciones[+b2.dataset.k].correcta ? "correcta" : "incorrecta"));
        aviso("Deducción anotada", "pista"); abrirCuaderno("pistas");
      }));
    }));
  }

  // ------------------------------------------------------------ final de cada acto
  function finalActo() {
    const F = ACT().final;
    ACT().alTerminar && ACT().alTerminar(A);
    transicion(F.titulo, () => {
      limpiar();
      ponerEscena(F.escenario);
      $("#lugar-titulo").textContent = F.lugar;
      decir(F.lineas, () => {
        if (F.duelo) return duelo(F.duelo, () => cierreActo());
        const els = val(F.elecciones, A);
        if (els) return mostrarOpciones(txt(F.pregunta || "¿Qué haces?"), els.map((el) => ({ texto: txt(el.texto), accion: () => {
          ocultarOpciones(); anotar("decision_final", txt(el.texto));
          decir(el.lineas, () => { el.efecto && el.efecto(A); cierreActo(); });
        } })));
        cierreActo();
      });
    });
  }
  function cierreActo() {
    limpiar();
    const ac = ACT();
    const logros = ac.logros(A);
    const n = logros.filter((l) => l[1]).length;
    const ultimo = G.acto === ACTOS.length - 1;
    const correctas = DEDUCCIONES.filter((d) => A.deduccionCorrecta(d.id)).length;
    const conocidas = DEDUCCIONES.filter((d) => d.pistas.every((p) => G.pistas.includes(p))).length;
    $("#final").innerHTML = `<div class="final-caja">
      <div class="final-etiqueta">${ultimo ? "Epílogo" : `Fin del acto ${ac.numero}`} · ${esc(ac.titulo)}</div>
      <h2>${esc(ac.tituloCierre ? txt(ac.tituloCierre(A)) : `Objetivos conseguidos: ${n} de ${logros.length}`)}</h2>
      <ul class="logros">${logros.map((l) => `<li class="${l[1] ? "si" : "no"}">${l[1] ? "✔" : "✘"} ${esc(l[0])}</li>`).join("")}</ul>
      <ul class="cierre">${ac.cierre(A).map((t) => `<li>${esc(txt(t))}</li>`).join("")}</ul>
      ${conocidas ? `<p class="misterio">🔎 Deducciones correctas sobre Tomás: ${correctas} de ${DEDUCCIONES.length}.</p>` : ""}
      <h3>Lo que acabas de practicar</h3>
      <div class="lecciones">${ac.lecciones.map((l) => `<div><b>${esc(l.area)}</b><p>${esc(l.texto)}</p></div>`).join("")}</div>
      ${ac.diagrama === "acto1" ? `<h3>El acto que has jugado era este diagrama de dependencias</h3>${diagramaActo1()}` : ""}
      ${ultimo ? "" : `<p class="continuara">Continúa en el acto ${ac.numero + 1}: ${esc(ACTOS[G.acto + 1].titulo)}.</p>`}
      <div class="final-botones">
        <button id="btn-csv" class="btn-sec">Registro de la partida (CSV)</button>
        <button id="btn-otra" class="btn-sec">Volver a la portada</button>
        ${ultimo ? "" : `<button id="btn-sig" class="btn-principal">Empezar el acto ${ac.numero + 1} →</button>`}
      </div><div id="caja-csv"></div></div>`;
    $("#final").classList.remove("oculto");
    anotar("fin_acto", `${ac.numero}: ${n}/${logros.length}`);
    $("#btn-otra").onclick = () => location.reload();
    $("#btn-csv").onclick = csv;
    if (!ultimo) $("#btn-sig").onclick = () => { $("#final").classList.add("oculto"); empezarActo(G.acto + 1); };
  }
  function diagramaActo1() {
    const h = (k) => ((k.startsWith("arg:") ? A.tiene(k.slice(4)) : G.flags[k]) ? "hecho" : "");
    const nodo = (x, y, t, k, cls) => `<g class="n ${k ? h(k) : ""} ${cls || ""}"><rect x="${x - 95}" y="${y - 18}" width="190" height="36" rx="8"/><text x="${x}" y="${y + 5}">${esc(t)}</text></g>`;
    const fl = (d) => `<path d="${d}" class="fl"/>`;
    return `<svg class="diagrama" viewBox="0 0 760 420" role="img" aria-label="Diagrama de dependencias del acto 1">
      <defs><marker id="fl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs>
      ${fl("M130 58V82")}${fl("M130 118V142")}${fl("M380 58V82")}${fl("M380 118V142")}${fl("M380 178V202")}
      ${fl("M380 238V256H130V274")}${fl("M380 256H630V274")}${fl("M630 58V142")}${fl("M475 100H560V142")}
      ${fl("M130 310V334")}${fl("M630 310V334")}${fl("M725 160H742V352H725")}${fl("M630 370V378")}
      ${fl("M130 370V396H240")}${fl("M380 256V378")}${fl("M30 160H14V396H240")}
      ${nodo(130, 40, "Leer el pliego", "leido_pliego")}${nodo(130, 100, "Cuaderno de Tomás", "leido_cuaderno")}${nodo(130, 160, "Javier confiesa", "arg:tabla")}
      ${nodo(380, 40, "Lucía, a punto de irse", "lucia_vista")}${nodo(380, 100, "Paco habla en el bar", "sabe_lucia")}${nodo(380, 160, "Carmen aprueba formación", "formacion")}${nodo(380, 220, "Lucía se queda", "lucia_queda", "meta")}
      ${nodo(630, 40, "Rosario no firma", "rosario_vista")}${nodo(630, 160, "Paco convoca a los vecinos", "reunion_convocada")}
      ${nodo(130, 292, "Coste de cumplir", "coste")}${nodo(130, 352, "Respaldo de Carmen", "arg:medicion")}
      ${nodo(630, 292, "Estudio de exposición", "estudio")}${nodo(630, 352, "Reunión vecinal", "vecinos_ok", "meta")}
      ${nodo(380, 396, "Reunión de arranque", "acta", "fin")}
    </svg><p class="leyenda">En color, lo que conseguiste. "Lucía se queda" desbloqueaba el coste y el estudio: era el camino crítico.</p>`;
  }
  function csv() {
    const filas = [["acto", "semana", "franja", "tipo", "detalle", "segundos"]].concat(G.registro.map((r) => [r.acto, r.semana, r.franja, r.tipo, r.detalle, r.t]));
    const texto = filas.map((f) => f.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(";")).join("\n");
    try {
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + texto], { type: "text/csv;charset=utf-8" }));
      a.download = "enlace_critico_registro.csv"; a.click();
    } catch (e) { /* visor sin descargas */ }
    $("#caja-csv").innerHTML = `<p>Si la descarga no empieza, copia el registro. Solo existe en este ordenador.</p><textarea readonly>${esc(texto)}</textarea>`;
  }

  function limpiar() {
    ocultarOpciones(); $("#capa").innerHTML = ""; $("#capa").classList.remove("oculta");
    $("#duelo").classList.add("oculto"); $("#cuaderno").classList.add("oculto"); $("#minijuego").classList.add("oculto");
  }

  // ------------------------------------------------------------ arranque
  function empezarActo(k) {
    G.acto = k; G.semana = 1; G.franja = 0;
    const ac = ACT();
    ponerEscena((ac.lugares[ac.lugarInicial] || {}).escenario || "mapa");
    $("#lugar-titulo").textContent = (ac.lugares[ac.lugarInicial] || {}).nombre || "";
    pintarCabecera();
    anotar("inicio_acto", ac.numero);
    transicion(`Acto ${ac.numero} · ${ac.titulo}`, () => decir(ac.intro, () => {
      ac.alEmpezar && ac.alEmpezar(A);
      if (ac.lugarInicial) mostrarLugar(ac.lugarInicial); else mostrarMapa();
    }), `Semana ${ac.semanaInicio}`);
  }
  function empezar(desde) {
    nuevaPartida(($("#in-nombre").value || "").trim().slice(0, 20) || "Álex");
    for (let k = 0; k < desde; k++) ACTOS[k].preset && ACTOS[k].preset(A);
    $("#portada").classList.add("oculto"); $("#juego").classList.remove("oculto");
    empezarActo(desde);
  }
  document.addEventListener("DOMContentLoaded", () => {
    $("#lista-actos").innerHTML = ACTOS.map((a, k) => `<button class="${k ? "btn-sec" : "btn-principal grande"}" data-k="${k}">${k ? `Acto ${a.numero}: ${esc(a.titulo)}` : "Empezar desde el principio"}</button>`).join("");
    $$("#lista-actos button").forEach((b) => (b.onclick = () => empezar(+b.dataset.k)));
    $("#in-nombre").addEventListener("keydown", (e) => { if (e.key === "Enter") empezar(0); });
    $("#dialogo").onclick = siguiente;
    $("#btn-cuaderno").onclick = () => abrirCuaderno();
    $("#btn-ayuda").onclick = abrirAyuda;
    // Pantalla completa (Android y ordenadores; el iPhone no la permite en páginas web)
    // Si el navegador lo permite (Android, ordenadores), entra y sale de pantalla completa.
    // Si no (iPhone), explica cómo añadir el juego a la pantalla de inicio, que lo abre sin barras.
    const raiz = document.documentElement;
    const pedir = raiz.requestFullscreen || raiz.webkitRequestFullscreen;
    const salir = document.exitFullscreen || document.webkitExitFullscreen;
    const enCompleta = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
    const comoApp = () => (window.matchMedia && (matchMedia("(display-mode: fullscreen)").matches || matchMedia("(display-mode: standalone)").matches)) || navigator.standalone === true;
    const ayuda = (txt) => dialogoInfo("Jugar a pantalla completa", txt);
    const alternar = () => {
      if (enCompleta()) { try { salir.call(document); } catch (e) { /* nada */ } return; }
      if (pedir) {
        try {
          const r = pedir.call(raiz, { navigationUI: "hide" });
          const bloquear = () => { try { screen.orientation.lock("landscape").catch(() => {}); } catch (e) { /* nada */ } };
          if (r && r.then) r.then(bloquear).catch(() => ayuda(TXT_OTRO)); else bloquear();
        } catch (e) { ayuda(TXT_OTRO); }
        return;
      }
      ayuda(/iPhone|iPod/.test(navigator.userAgent) ? TXT_IPHONE : TXT_OTRO);
    };
    const TXT_IPHONE = 'El iPhone no deja poner una página web a pantalla completa, pero hay un truco que funciona muy bien:<br><br>1. Pulsa el botón <b>Compartir</b> de Safari (el cuadrado con la flecha hacia arriba).<br>2. Elige <b>"Añadir a pantalla de inicio"</b>.<br>3. Abre el juego desde el icono nuevo: se verá sin barras del navegador.<br><br>El juego sigue sin guardar ni enviar ningún dato.';
    const TXT_OTRO = 'Este navegador no deja activar la pantalla completa desde la página. Prueba con <b>Chrome</b>, o abre el menú del navegador (⋮) y elige <b>"Añadir a pantalla de inicio"</b> o <b>"Instalar aplicación"</b>: al abrirlo desde el icono se verá sin barras.';
    $$(".btn-completa").forEach((b) => { b.onclick = (e) => { e.stopPropagation(); alternar(); }; });
    const marcar = () => { const c = enCompleta(); $$(".btn-completa").forEach((b) => b.classList.toggle("activa", c)); $$(".btn-completa:not(.btn-completa-mini)").forEach((b) => (b.textContent = c ? "⛶ Salir de pantalla completa" : "⛶ Pantalla completa")); };
    document.addEventListener("fullscreenchange", marcar); document.addEventListener("webkitfullscreenchange", marcar);
    // Abierto ya desde el icono de inicio: no hace falta el botón.
    if (comoApp()) $$(".btn-completa").forEach((b) => (b.hidden = true));
    document.addEventListener("keydown", (e) => {
      if ((e.key === " " || e.key === "Enter") && !$("#dialogo").classList.contains("oculto") && document.activeElement.id !== "in-nombre") { e.preventDefault(); siguiente(); }
    });
  });
})();
