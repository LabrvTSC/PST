// =====================================================================
// ARTE PROVISIONAL (SVG). Cada escenario se sustituirá por un render 3D.
// Para usar una imagen: ESCENARIOS.oficina = '<img src="img/oficina.jpg">';
// =====================================================================

const ESCENARIOS = {
  oficina: `
  <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
    <rect width="1600" height="900" fill="#e9e4da"/>
    <rect y="640" width="1600" height="260" fill="#b9a98f"/>
    <rect x="980" y="110" width="480" height="330" fill="#a9cbe0" stroke="#7a6a55" stroke-width="14"/>
    <path d="M980 360 L1120 250 L1240 320 L1350 230 L1460 300 L1460 440 L980 440Z" fill="#7f9a7a"/>
    <line x1="1220" y1="110" x2="1220" y2="440" stroke="#7a6a55" stroke-width="10"/>
    <rect x="140" y="520" width="900" height="40" fill="#6d5a44"/>
    <rect x="170" y="560" width="30" height="200" fill="#5a4a38"/><rect x="980" y="560" width="30" height="200" fill="#5a4a38"/>
    <rect x="520" y="360" width="260" height="160" rx="8" fill="#2d3748"/><rect class="brillo" x="540" y="378" width="220" height="124" fill="#4a7fb0"/>
    <rect x="250" y="480" width="150" height="40" fill="#fff" transform="rotate(-6 325 500)"/>
    <rect x="270" y="470" width="150" height="40" fill="#f7f3e8" transform="rotate(3 345 490)"/>
    <rect x="120" y="150" width="300" height="200" fill="#fdfbf6" stroke="#c9bfae" stroke-width="6"/>
    <path d="M150 300 L220 260 L290 280 L360 200 L390 220" stroke="#3a6fb0" stroke-width="8" fill="none"/>
  </svg>`,

  sierra: `
  <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ec3e6"/><stop offset="1" stop-color="#dcecf5"/></linearGradient></defs>
    <rect width="1600" height="900" fill="url(#cielo)"/>
    <g class="nubes" fill="#fff" opacity=".85"><ellipse cx="200" cy="120" rx="90" ry="26"/><ellipse cx="260" cy="105" rx="60" ry="24"/><ellipse cx="700" cy="80" rx="70" ry="20"/><ellipse cx="750" cy="70" rx="45" ry="18"/></g><g class="nubes lentas" fill="#fff" opacity=".6"><ellipse cx="-100" cy="170" rx="110" ry="22"/><ellipse cx="1100" cy="140" rx="80" ry="20"/></g>
    <path d="M0 620 L260 380 L460 520 L700 300 L980 560 L1200 420 L1600 640 L1600 900 L0 900Z" fill="#8a9b7c"/>
    <path d="M0 760 L400 600 L800 700 L1200 620 L1600 720 L1600 900 L0 900Z" fill="#6f8461"/>
    <g fill="#3f5a3a">
      <path class="pino" d="M1080 600 l30 -110 l30 110z"/><path class="pino" d="M1130 610 l34 -130 l34 130z"/><path class="pino" d="M1190 605 l28 -100 l28 100z"/><path class="pino" d="M1240 612 l32 -120 l32 120z"/>
    </g>
    <g stroke="#555" stroke-width="7" fill="none">
      <path d="M690 300 L670 120 L650 300 M670 120 L670 300 M655 250 L685 200 M660 200 L680 160"/>
    </g>
    <rect x="640" y="140" width="22" height="34" fill="#ddd" stroke="#555" stroke-width="3"/>
    <path class="traza" d="M674 150 Q1000 250 1380 420" stroke="#e05a47" stroke-width="5" fill="none"/>
    <ellipse cx="1030" cy="285" rx="360" ry="70" fill="#e05a47" opacity=".12" transform="rotate(16 1030 285)"/>
    <g stroke="#555" stroke-width="6" fill="none"><path d="M1395 520 L1380 410 L1365 520 M1380 410 L1380 520"/></g>
  </svg>`,

  almacen: `
  <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
    <rect width="1600" height="900" fill="#d7dde3"/>
    <rect y="700" width="1600" height="200" fill="#9aa4ad"/>
    <g fill="#d48a3a" stroke="#8a5a2a" stroke-width="4">
      <rect x="120" y="200" width="440" height="20"/><rect x="120" y="400" width="440" height="20"/><rect x="120" y="600" width="440" height="20"/>
      <rect x="1040" y="200" width="440" height="20"/><rect x="1040" y="400" width="440" height="20"/><rect x="1040" y="600" width="440" height="20"/>
    </g>
    <g fill="#c8b48e" stroke="#8a7350" stroke-width="3">
      <rect x="150" y="300" width="110" height="100"/><rect x="280" y="320" width="120" height="80"/><rect x="420" y="290" width="110" height="110"/>
      <rect x="1070" y="510" width="130" height="90"/><rect x="1220" y="500" width="110" height="100"/><rect x="1350" y="520" width="100" height="80"/>
    </g>
    <circle cx="800" cy="480" r="150" fill="#f1f3f5" stroke="#6b7785" stroke-width="10"/>
    <circle cx="800" cy="480" r="40" fill="#6b7785"/>
    <rect x="785" y="620" width="30" height="90" fill="#6b7785"/>
    <circle cx="1300" cy="300" r="70" fill="#f1f3f5" stroke="#6b7785" stroke-width="7"/>
  </svg>`,

  control: `
  <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
    <rect width="1600" height="900" fill="#1f2733"/>
    <rect y="680" width="1600" height="220" fill="#151b24"/>
    <g fill="#0f1620" stroke="#3b4a5e" stroke-width="6">
      <rect x="140" y="140" width="400" height="240"/><rect x="600" y="110" width="400" height="270"/><rect x="1060" y="140" width="400" height="240"/>
    </g>
    <path class="traza" d="M170 330 L250 300 L330 320 L410 250 L510 280" stroke="#4fd1c5" stroke-width="6" fill="none"/>
    <g fill="none" stroke="#9fb3c8" stroke-width="4">
      <circle cx="700" cy="250" r="16"/><circle cx="800" cy="190" r="16"/><circle cx="900" cy="260" r="16"/><circle cx="780" cy="320" r="16"/>
    </g>
    <g stroke-width="5"><line x1="700" y1="250" x2="800" y2="190" stroke="#68d391"/><line class="parpadea" x1="800" y1="190" x2="900" y2="260" stroke="#fc8181"/><line x1="700" y1="250" x2="780" y2="320" stroke="#68d391"/></g>
    <path class="traza" d="M1090 200 L1160 330 L1230 210 L1300 350 L1370 230 L1430 300" stroke="#f6ad55" stroke-width="6" fill="none"/>
    <rect x="200" y="560" width="1200" height="40" fill="#2d3a4b"/>
    <g><circle class="parpadea" cx="260" cy="580" r="7" fill="#fc8181"/><circle class="parpadea lento" cx="290" cy="580" r="7" fill="#68d391"/><circle class="parpadea lento" cx="320" cy="580" r="7" fill="#f6ad55"/></g>
    <g stroke="#6c8db3" stroke-width="3" opacity=".35">
      <line x1="1250" y1="0" x2="1180" y2="140"/><line x1="1350" y1="0" x2="1280" y2="140"/><line x1="1450" y1="0" x2="1380" y2="140"/><line x1="1550" y1="0" x2="1480" y2="140"/>
    </g>
  </svg>`,

  reunion: `
  <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
    <rect width="1600" height="900" fill="#efe9e1"/>
    <rect y="660" width="1600" height="240" fill="#a89780"/>
    <rect x="560" y="120" width="480" height="300" fill="#fdfbf6" stroke="#bfb3a2" stroke-width="8"/>
    <text x="800" y="200" font-size="40" text-anchor="middle" fill="#4a5568" font-family="sans-serif">Pruebas de aceptación</text>
    <rect x="620" y="250" width="360" height="24" fill="#68d391"/><rect x="620" y="300" width="300" height="24" fill="#68d391"/><rect x="620" y="350" width="250" height="24" fill="#f6ad55"/>
    <ellipse cx="800" cy="620" rx="620" ry="90" fill="#6d5a44"/>
    <rect x="1250" y="140" width="200" height="260" fill="#2f7d6d" opacity=".25"/>
    <text x="1350" y="285" font-size="34" text-anchor="middle" fill="#2f7d6d" font-family="sans-serif">Diputación</text>
  </svg>`
};


// ---- Escenarios nuevos del acto 1 (provisionales) ----
ESCENARIOS.sala = `
  <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
    <rect width="1600" height="900" fill="#dfe6ec"/>
    <rect y="660" width="1600" height="240" fill="#9fb0bf"/>
    <rect x="120" y="140" width="520" height="300" fill="#fff" stroke="#9aa9b8" stroke-width="8"/>
    <path d="M124 436 L150 300 L170 214 L200 260 L260 360 L330 410 L400 424 L470 392 L520 350 L545 340 L570 350 L600 362 L636 380 L636 436 Z" fill="#c9b79c" stroke="#8a7458" stroke-width="3"/>
    <g fill="#3f6b3a"><path d="M522 342 l9 -24 l9 24z"/><path d="M536 340 l9 -22 l9 22z"/><path d="M550 342 l9 -24 l9 24z"/></g>
    <line x1="170" y1="214" x2="170" y2="198" stroke="#2d3748" stroke-width="4"/><line x1="600" y1="362" x2="600" y2="330" stroke="#2d3748" stroke-width="4"/>
    <ellipse cx="385" cy="264" rx="225" ry="20" transform="rotate(16.8 385 264)" fill="#3a6fb0" fill-opacity="0.12" stroke="#3a6fb0" stroke-width="2" stroke-dasharray="6 6"/>
    <line x1="170" y1="198" x2="600" y2="330" stroke="#e05a47" stroke-width="3"/>
    <text x="380" y="180" font-size="30" text-anchor="middle" fill="#4a5568" font-family="sans-serif">Perfil vano 5 (escala vertical exagerada)</text>
    <text x="178" y="190" font-size="20" fill="#4a5568" font-family="sans-serif">Pico Rayo</text>
    <text x="596" y="318" font-size="20" text-anchor="end" fill="#4a5568" font-family="sans-serif">Valdehondo</text>
    <text x="300" y="232" font-size="20" fill="#3a6fb0" font-family="sans-serif">1.ª zona de Fresnel</text>
    <rect x="900" y="420" width="560" height="36" fill="#6d5a44"/>
    <rect x="980" y="270" width="200" height="150" rx="8" fill="#2d3748"/><rect class="brillo" x="996" y="286" width="168" height="112" fill="#4a7fb0"/>
    <rect x="1220" y="280" width="200" height="140" rx="8" fill="#2d3748"/><rect x="1236" y="296" width="168" height="102" fill="#68a0c8"/>
    <circle cx="1460" cy="200" r="60" fill="#f1f3f5" stroke="#6b7785" stroke-width="7"/><circle cx="1460" cy="200" r="16" fill="#6b7785"/>
  </svg>`;

ESCENARIOS.ayuntamiento = `
  <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
    <rect width="1600" height="900" fill="#efe6d8"/>
    <rect y="640" width="1600" height="260" fill="#8c6f4e"/>
    <rect x="620" y="120" width="360" height="240" fill="#fdfbf6" stroke="#b9a98f" stroke-width="10"/>
    <path d="M660 300 L740 220 L800 270 L880 190 L940 300Z" fill="#7f9a7a"/>
    <rect x="200" y="110" width="40" height="460" fill="#6d5a44"/>
    <rect x="240" y="120" width="160" height="100" fill="#c53030"/><rect x="240" y="153" width="160" height="34" fill="#ecc94b"/>
    <rect x="1240" y="110" width="40" height="460" fill="#6d5a44"/>
    <rect x="1280" y="120" width="160" height="100" fill="#2b6cb0"/>
    <rect x="420" y="520" width="760" height="40" fill="#5a4a38"/>
    <rect x="460" y="560" width="26" height="140" fill="#4a3c2c"/><rect x="1114" y="560" width="26" height="140" fill="#4a3c2c"/>
    <text x="800" y="420" font-size="40" text-anchor="middle" fill="#6d5a44" font-family="serif">Ayuntamiento de Valdehondo</text>
  </svg>`;

ESCENARIOS.bar = `
  <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
    <rect width="1600" height="900" fill="#5b3a29"/>
    <rect y="620" width="1600" height="280" fill="#3d271b"/>
    <rect x="0" y="470" width="1600" height="150" fill="#8a5a3c"/>
    <rect x="0" y="450" width="1600" height="26" fill="#a8744f"/>
    <g class="brillo" fill="#d69e2e" opacity=".85"><circle cx="300" cy="120" r="26"/><circle cx="800" cy="120" r="26"/><circle cx="1300" cy="120" r="26"/></g>
    <g stroke="#d69e2e" stroke-width="3"><line x1="300" y1="0" x2="300" y2="94"/><line x1="800" y1="0" x2="800" y2="94"/><line x1="1300" y1="0" x2="1300" y2="94"/></g>
    <rect x="1080" y="180" width="320" height="190" rx="10" fill="#1a202c"/><rect class="parpadea lento" x="1096" y="196" width="288" height="158" fill="#38a169"/>
    <circle cx="1240" cy="275" r="10" fill="#fff"/>
    <g fill="#c6a07a"><rect x="160" y="250" width="36" height="120" rx="6"/><rect x="214" y="270" width="36" height="100" rx="6"/><rect x="268" y="240" width="36" height="130" rx="6"/></g>
    <text x="640" y="300" font-size="64" text-anchor="middle" fill="#f6e05e" font-family="serif">El Repetidor</text>
  </svg>`;

ESCENARIOS.mapa = `
  <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
    <rect width="1600" height="900" fill="#e8e1cf"/>
    <g class="nubes" fill="#fffdf6" opacity=".85"><ellipse cx="200" cy="120" rx="90" ry="26"/><ellipse cx="260" cy="105" rx="60" ry="24"/><ellipse cx="700" cy="80" rx="70" ry="20"/><ellipse cx="750" cy="70" rx="45" ry="18"/></g><g class="nubes lentas" fill="#fffdf6" opacity=".6"><ellipse cx="-100" cy="170" rx="110" ry="22"/><ellipse cx="1100" cy="140" rx="80" ry="20"/></g>
    <path d="M0 900 L0 560 L260 380 L420 470 L640 300 L860 450 L1040 330 L1300 480 L1600 360 L1600 900Z" fill="#b8c4a2"/>
    <path d="M0 900 L0 700 L400 600 L760 680 L1100 610 L1600 690 L1600 900Z" fill="#9fb08a"/>
    <path d="M220 760 C 500 700, 700 560, 1080 420" stroke="#a08c6a" stroke-width="10" fill="none" stroke-dasharray="2 18" stroke-linecap="round"/>
    <path class="traza" d="M640 300 L1040 330" stroke="#e05a47" stroke-width="4"/>
    <g stroke="#555" stroke-width="5" fill="none"><path d="M650 300 L640 220 L630 300 M640 220 L640 300"/><path d="M1050 330 L1040 250 L1030 330 M1040 250 L1040 330"/></g>
  </svg>`;

ESCENARIOS.obra = `
  <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="cielo2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9cc7e4"/><stop offset="1" stop-color="#e3eef5"/></linearGradient></defs>
    <rect width="1600" height="900" fill="url(#cielo2)"/>
    <g class="nubes" fill="#fff" opacity=".85"><ellipse cx="200" cy="120" rx="90" ry="26"/><ellipse cx="260" cy="105" rx="60" ry="24"/><ellipse cx="700" cy="80" rx="70" ry="20"/><ellipse cx="750" cy="70" rx="45" ry="18"/></g><g class="nubes lentas" fill="#fff" opacity=".6"><ellipse cx="-100" cy="170" rx="110" ry="22"/><ellipse cx="1100" cy="140" rx="80" ry="20"/></g>
    <path d="M0 640 L300 420 L520 540 L800 330 L1100 560 L1360 440 L1600 600 L1600 900 L0 900Z" fill="#8a9b7c"/>
    <path d="M0 780 L500 650 L900 730 L1300 660 L1600 740 L1600 900 L0 900Z" fill="#6f8461"/>
    <g stroke="#4a5568" stroke-width="8" fill="none"><path d="M760 700 L800 160 L840 700 M770 560 L830 560 M778 420 L822 420 M786 290 L814 290 M770 560 L822 420 M830 560 L778 420"/></g>
    <circle cx="830" cy="200" r="36" fill="#edf2f7" stroke="#4a5568" stroke-width="6"/>
    <rect x="300" y="640" width="160" height="70" rx="8" fill="#ecc94b"/><rect x="330" y="610" width="90" height="40" rx="6" fill="#d69e2e"/>
    <g fill="#3f5a3a"><path class="pino" d="M1180 600 l30 -110 l30 110z"/><path class="pino" d="M1230 610 l34 -130 l34 130z"/><path class="pino" d="M1290 605 l28 -100 l28 100z"/></g>
  </svg>`;

ESCENARIOS.incendio = `
  <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="cielo3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b2c1a"/><stop offset=".6" stop-color="#d9772b"/><stop offset="1" stop-color="#f6c26b"/></linearGradient></defs>
    <rect width="1600" height="900" fill="url(#cielo3)"/>
    <g fill="#5a4a44" opacity=".55"><ellipse class="humo" cx="500" cy="300" rx="380" ry="140"/><ellipse class="humo" cx="900" cy="220" rx="420" ry="150"/><ellipse class="humo" cx="1300" cy="320" rx="360" ry="130"/></g>
    <path d="M0 640 L300 430 L520 540 L800 340 L1100 560 L1360 450 L1600 600 L1600 900 L0 900Z" fill="#3b2f2a"/>
    <g fill="#f56565"><path class="llama" d="M980 560 q20 -60 40 0 q20 -80 40 0 q20 -50 40 0z"/><path class="llama" d="M1180 520 q20 -70 40 0 q20 -90 40 0 q20 -60 40 0z"/><path class="llama" d="M1380 575 q15 -50 30 0 q15 -70 30 0z"/></g>
    <g fill="#f6e05e" opacity=".8"><path class="llama" d="M1000 560 q10 -30 20 0z"/><path class="llama" d="M1200 520 q10 -40 20 0z"/></g>
    <g fill="#ffb347"><circle class="brasa" cx="1040" cy="520" r="4"/><circle class="brasa" cx="1230" cy="480" r="3"/><circle class="brasa" cx="1120" cy="540" r="3"/><circle class="brasa" cx="1300" cy="500" r="4"/><circle class="brasa" cx="1000" cy="530" r="3"/></g>
    <g stroke="#1a202c" stroke-width="8" fill="none"><path d="M760 700 L800 200 L840 700 M770 560 L830 560 M778 420 L822 420"/></g>
    <circle cx="830" cy="240" r="34" fill="#e2e8f0" stroke="#1a202c" stroke-width="6"/>
  </svg>`;

function retrato(idPersonaje) {
  const p = PERSONAJES[idPersonaje];
  if (!p || idPersonaje === "narrador") return "";
  const ini = p.nombre.split(" ").map(s => s[0]).join("");
  return `<svg viewBox="0 0 100 100" class="retrato-svg">
    <circle cx="50" cy="50" r="48" fill="${p.color}"/>
    <circle cx="50" cy="40" r="18" fill="#f3e3d3"/>
    <path d="M18 92 Q50 52 82 92Z" fill="#f3e3d3" opacity=".9"/>
    <text x="50" y="96" font-size="0" fill="none">${ini}</text>
  </svg><span class="iniciales">${ini}</span>`;
}

// =====================================================================
// ARTE 3D (renders). Lista aquí lo que ya exista en la carpeta arte/;
// lo que no esté listado se dibuja con el SVG provisional.
//   personajes: { lucia: ["neutral", "neutral_habla", "enfado"] }
//     -> arte/personajes/lucia/neutral.webp, etc.
//   escenarios: ["oficina", "bar"] -> arte/escenarios/oficina.webp
// Guía completa en docs/arte-3d.md.
// =====================================================================
const ARTE = { personajes: {}, escenarios: [] };
(ARTE.escenarios || []).forEach((id) => { ESCENARIOS[id] = `<img class="fondo" src="arte/escenarios/${id}.webp" alt="">`; });

// =====================================================================
// PERSONAJES ILUSTRADOS (SVG original, provisional hasta tener renders)
// Cada personaje se define por su aspecto; dibujarPersonaje() lo pinta.
// Las clases "ojos" y "boca" se animan desde estilos.css.
// =====================================================================
const ASPECTO = {
  yo:       { piel: "#e8bf9b", pelo: "#3a2a20", peinado: "corto",   ropa: "#e0673f", detalle: "camisa" },
  carmen:   { piel: "#ecc6a8", pelo: "#3b2a20", peinado: "melena",  ropa: "#5b3f86", detalle: "chaqueta", gafas: true },
  javier:   { piel: "#e3b892", pelo: "#1e1a18", peinado: "engominado", ropa: "#2d3748", detalle: "corbata", corbata: "#c0392b" },
  lucia:    { piel: "#d9a27c", pelo: "#4a2c1a", peinado: "coleta",  ropa: "#3a6fb0", detalle: "sudadera" },
  sergio:   { piel: "#f0cdb0", pelo: "#c9a24a", peinado: "corto",   ropa: "#3a6fb0", detalle: "camisa", gafas: true },
  paco:     { piel: "#c98e62", pelo: "#8d8d8d", peinado: "corto",   ropa: "#e8812f", detalle: "chaleco", bigote: "#8d8d8d", casco: "#f2c230" },
  rosario:  { piel: "#e7bd9a", pelo: "#6b4a2f", peinado: "rizado",  ropa: "#2f855a", detalle: "chaqueta", pendientes: true },
  andres:   { piel: "#f0c9a8", pelo: "#6d5a4a", peinado: "calvo",   ropa: "#2f7d6d", detalle: "jersey", gafas: true },
  vecina:   { piel: "#e9c4a4", pelo: "#d2d2d2", peinado: "rizado",  ropa: "#b7791f", detalle: "rebeca" },
  vecino:   { piel: "#d7a886", pelo: "#bdbdbd", peinado: "calvo",   ropa: "#718096", detalle: "camisa", bigote: "#bdbdbd", boina: "#4a3f35" },
  marta:    { piel: "#f1cfb4", pelo: "#c9a24a", peinado: "melena",  ropa: "#b04a5a", detalle: "chaqueta", pendientes: true },
  diputado: { piel: "#ecc2a2", pelo: "#a5a5a5", peinado: "engominado", ropa: "#1f2a44", detalle: "corbata", corbata: "#3a6fb0" },
  bruno:    { piel: "#dcae8a", pelo: "#2a211c", peinado: "engominado", ropa: "#9c4221", detalle: "chaqueta", barba: "#2a211c" },
  tomas:    { piel: "#e6bb98", pelo: "#5a4030", peinado: "despeinado", ropa: "#4a5568", detalle: "jersey", gafas: true, barba: "#5a4030" },
  elena:    { piel: "#d8a07a", pelo: "#2b1d16", peinado: "coleta",  ropa: "#c53030", detalle: "bomberos", casco: "#d63a2f" }
};

function dibujarPersonaje(id, color) {
  const a = ASPECTO[id] || ASPECTO.yo;
  const pelo = a.pelo, piel = a.piel;
  const sombra = "rgba(0,0,0,.12)";
  const detrasPelo = {
    melena: `<path d="M31 46 Q30 22 50 21 Q70 22 69 46 L70 64 Q60 60 50 60 Q40 60 30 64Z" fill="${pelo}"/>`,
    coleta: `<ellipse cx="66" cy="40" rx="6" ry="10" fill="${pelo}" transform="rotate(20 66 40)"/>`,
    rizado: `<g fill="${pelo}"><circle cx="34" cy="36" r="7"/><circle cx="66" cy="36" r="7"/><circle cx="35" cy="48" r="6"/><circle cx="65" cy="48" r="6"/></g>`
  }[a.peinado] || "";
  const delantePelo = {
    corto: `<path d="M35 42 Q34 24 50 23 Q66 24 65 42 Q62 32 50 31 Q38 32 35 42Z" fill="${pelo}"/>`,
    melena: `<path d="M34 44 Q35 25 50 24 Q65 25 66 44 Q60 33 47 31 Q40 34 34 44Z" fill="${pelo}"/>`,
    coleta: `<path d="M35 42 Q35 24 50 23 Q65 24 65 42 Q58 30 50 30 Q42 30 35 42Z" fill="${pelo}"/>`,
    engominado: `<path d="M35 40 Q35 23 51 22 Q66 23 65 40 Q64 30 54 28 Q44 28 35 40Z" fill="${pelo}"/><path d="M40 30 Q50 25 61 30" stroke="rgba(255,255,255,.25)" stroke-width="1.2" fill="none"/>`,
    despeinado: `<path d="M34 42 L36 28 L41 31 L44 23 L49 29 L54 22 L57 29 L63 25 L64 33 L66 42 Q60 32 50 31 Q40 32 34 42Z" fill="${pelo}"/>`,
    rizado: `<g fill="${pelo}"><circle cx="40" cy="28" r="7"/><circle cx="50" cy="25" r="8"/><circle cx="60" cy="28" r="7"/><circle cx="36" cy="37" r="5"/><circle cx="64" cy="37" r="5"/></g>`,
    calvo: `<path d="M34 46 Q34 38 37 35 L37 46Z M66 46 Q66 38 63 35 L63 46Z" fill="${pelo}"/>`
  }[a.peinado] || "";
  const ropa = {
    camisa: `<path d="M44 70 L50 78 L56 70" fill="#fff" opacity=".85"/>`,
    corbata: `<path d="M44 70 L50 77 L56 70Z" fill="#fff"/><path d="M50 76 L47.5 80 L50 96 L52.5 80Z" fill="${a.corbata || "#c0392b"}"/>`,
    chaqueta: `<path d="M44 70 L50 80 L56 70" fill="${sombra}"/><path d="M42 72 L50 92 L58 72" stroke="rgba(0,0,0,.25)" stroke-width="1" fill="none"/>`,
    sudadera: `<path d="M40 71 Q50 80 60 71" stroke="rgba(255,255,255,.5)" stroke-width="2" fill="none"/><line x1="47" y1="76" x2="46" y2="86" stroke="#fff" stroke-width="1"/><line x1="53" y1="76" x2="54" y2="86" stroke="#fff" stroke-width="1"/>`,
    jersey: `<path d="M42 71 Q50 77 58 71" stroke="rgba(0,0,0,.25)" stroke-width="2.5" fill="none"/>`,
    rebeca: `<line x1="50" y1="74" x2="50" y2="100" stroke="rgba(0,0,0,.25)" stroke-width="1.2"/><circle cx="50" cy="82" r="1" fill="#fff"/><circle cx="50" cy="90" r="1" fill="#fff"/>`,
    chaleco: `<rect x="24" y="86" width="52" height="4" fill="#dfe6ec" opacity=".9"/><path d="M44 70 L50 78 L56 70" fill="#5a6b7a"/>`,
    bomberos: `<rect x="22" y="84" width="56" height="4" fill="#f2e94e"/><rect x="22" y="90" width="56" height="2" fill="#dfe6ec"/>`
  }[a.detalle] || "";
  const casco = a.casco
    ? `<path d="M32 38 Q32 18 50 18 Q68 18 68 38 Z" fill="${a.casco}"/><rect x="28" y="36" width="44" height="4" rx="2" fill="${a.casco}"/><path d="M50 18 L50 37" stroke="rgba(0,0,0,.15)" stroke-width="3"/>`
    : a.boina ? `<ellipse cx="50" cy="29" rx="17" ry="6" fill="${a.boina}"/><circle cx="50" cy="23" r="1.6" fill="${a.boina}"/>` : "";
  const gafas = a.gafas ? `<g fill="none" stroke="#2d2d2d" stroke-width="1.2"><circle cx="44" cy="44" r="4"/><circle cx="56" cy="44" r="4"/><path d="M48 44 L52 44"/></g>` : "";
  const bigote = a.bigote ? `<path d="M44 51.5 Q50 49 56 51.5 Q50 53 44 51.5Z" fill="${a.bigote}"/>` : "";
  const barba = a.barba ? `<path d="M36 46 Q37 62 50 63 Q63 62 64 46 Q61 56 50 57 Q39 56 36 46Z" fill="${a.barba}" opacity=".9"/>` : "";
  const pendientes = a.pendientes ? `<circle cx="35" cy="50" r="1.4" fill="#f2c230"/><circle cx="65" cy="50" r="1.4" fill="#f2c230"/>` : "";
  const retardo = (id.length * 0.7) % 4;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <defs><clipPath id="cp-${id}"><circle cx="50" cy="50" r="48"/></clipPath></defs>
    <circle cx="50" cy="50" r="48" fill="${color}"/>
    <g clip-path="url(#cp-${id})"><g class="respira">
      ${detrasPelo}
      <path d="M14 104 Q15 74 50 69 Q85 74 86 104Z" fill="${a.ropa}"/>${ropa}
      <rect x="44.5" y="57" width="11" height="14" rx="4" fill="${piel}"/><rect x="44.5" y="57" width="11" height="6" fill="${sombra}"/>
      <circle cx="34.5" cy="46" r="3.2" fill="${piel}"/><circle cx="65.5" cy="46" r="3.2" fill="${piel}"/>
      <ellipse cx="50" cy="44" rx="15.5" ry="18" fill="${piel}"/>
      ${barba}${delantePelo}${casco}
      <path d="M41 39.5 Q44 38 47 39.5 M53 39.5 Q56 38 59 39.5" stroke="${a.casco ? "#3a2a20" : pelo}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
      <g class="ojos" style="animation-delay:${retardo}s"><ellipse cx="44" cy="44" rx="1.7" ry="2" fill="#2a2420"/><ellipse cx="56" cy="44" rx="1.7" ry="2" fill="#2a2420"/></g>
      ${gafas}
      <path d="M50 45 Q48.5 49.5 50.5 50" stroke="rgba(0,0,0,.25)" stroke-width="1" fill="none"/>
      ${bigote}
      <ellipse class="boca" cx="50" cy="54.5" rx="3.6" ry="1.1" fill="#8a3b3b"/>
      ${pendientes}
    </g></g>
  </svg>`;
}
