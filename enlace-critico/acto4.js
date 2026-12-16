// =====================================================================
// ENLACE CRÍTICO · ACTO 4 "FUEGO" (semana 15) Y EPÍLOGO
// Un incendio forestal con la red en pruebas. Todo lo anterior cuenta.
// =====================================================================

Object.assign(ARGUMENTOS, {
  verdad: { texto: "\"No hay redes infalibles. Digamos lo que sabemos: qué vanos funcionan, qué riesgos hay y qué plan tenemos.\"", fuente: "Elena Ruiz" },
  plan:   { texto: "\"Si cae el vano 5, el tráfico de emergencias de Valdehondo sale por el enlace satélite de respaldo. Con menos capacidad, pero sin cortes.\"", fuente: "{lucia}" }
});

// Margen del vano 5 durante el incendio, en dB sobre el umbral del receptor.
// Combina las antenas (acto 2), la zona de Fresnel y la alineación (acto 3)
// y la pérdida extra por las llamas y el humo caliente cerca del trayecto.
function margenFuego(a) {
  const rsl = nominalV5(a) - (a.f("perdida_apunt") || 0);
  const fuego = DATOS.fuego[a.f("fresnel") === "torre" ? "torre" : "riesgo"];
  return Math.round((rsl - DATOS.umbral - fuego - defectoV5(a)) * 10) / 10;
}
// Con las pruebas recortadas y sin protocolo, nadie detectó un conector con
// humedad en Valdehondo: pérdida extra (supuesto narrativo).
function defectoV5(a) { return a.f("pruebas_recortadas") && !a.tiene("pruebas") ? DATOS.conectorHumedo : 0; }
// Horas de batería que le quedan a Valdehondo según las franjas pasadas
const A4_BATERIA = ["unas diez horas", "unas seis horas", "menos de una hora"];

const A4_LUGARES = {
  control:    { nombre: "Centro de control de la red", escenario: "control", franjas: [0, 1, 2], personajes: ["lucia", "andres"], descripcion: "Pantallas, alarmas y café frío." },
  puesto:     { nombre: "Puesto de mando avanzado", escenario: "incendio", franjas: [0, 1, 2], personajes: ["elena", "paco"], descripcion: "A dos kilómetros del frente de llamas." },
  diputacion: { nombre: "Gabinete de crisis", escenario: "reunion", franjas: [0, 1, 2], personajes: ["diputado", "carmen", "rosario"], descripcion: "El diputado prepara su rueda de prensa." }
};

const A4_TEMAS = {
  lucia: [
    { id: "l4_estado", etiqueta: "¿Cómo está la red?", cond: (a) => !a.f("energia_aviso"),
      lineas: (a) => [
        ["lucia", "Siete de ocho vanos llevan tráfico; el 8 sigue en pruebas de aceptación. La red analógica de los bomberos ha caído: ahora mismo somos lo único que tienen."],
        ["lucia", `Problema uno: Valdehondo se ha quedado sin red eléctrica desde las 14:30. Aguanta con baterías: le quedan ${A4_BATERIA[Math.min(2, a.f("franjas_bateria") || 0)]}.`],
        ["lucia", "Y recuerda que la red es un árbol: si cae Valdehondo o el vano 5, se quedan aislados Valdehondo y sus tres vanos. Cada vano es un punto único de fallo."],
        ...(() => {
          const m = margenFuego(a), perdida = DATOS.fuego[a.f("fresnel") === "torre" ? "torre" : "riesgo"];
          const causa = a.f("fresnel") === "torre" ? "el humo caliente que cruza el trayecto" : "las llamas de la loma de los pinos, que llegan a la zona de Fresnel";
          const base = ["lucia", `El fuego va hacia la loma de los pinos. En el vano 5 ya perdemos unos ${perdida} dB por ${causa}. Nos quedan ${fmt(m)} dB sobre el umbral.`];
          const defecto = defectoV5(a) ? [["lucia", `Y hay algo peor: un conector con humedad en Valdehondo nos come ${DATOS.conectorHumedo} dB. Con cuatro semanas de pruebas lo habríamos visto.`]] : [];
          return [base, ...defecto, m >= DATOS.margenSeguro ? ["lucia", "Con ese margen aguantamos aunque las rachas muevan la torre."]
            : m >= 0 ? ["lucia", `Problema dos: vamos muy justos. Pedimos al menos ${DATOS.margenSeguro} dB: con las rachas perderemos la señal a ratos.`]
            : ["lucia", "Problema dos: estamos por debajo del umbral. El vano 5 se cae cada vez que el humo se espesa."]];
        })()
      ],
      efecto: (a) => { a.set("energia_aviso", true); } },
    { id: "l4_planb", etiqueta: "Preparar un plan B por si cae el vano 5", cond: (a) => a.f("energia_aviso") && !a.tiene("plan"),
      lineas: [
        ["lucia", "En un árbol no hay ruta alternativa por radio. Pero la Diputación tiene un enlace satélite de respaldo en Valdehondo: puedo pasar por ahí el tráfico de emergencias con prioridad. Menos capacidad, pero suficiente para las brigadas."],
        ["lucia", "Dame una hora y queda lista."]
      ],
      efecto: (a) => { a.arg("plan"); a.set("ruta_alt", true); } }
  ],
  andres: [
    { id: "a4_hola", etiqueta: "Coordinar con la Diputación", cond: (a) => !a.f("a4_hola"),
      lineas: (a) => a.f("etica") === "destapar"
        ? [["andres", "Gracias por lo de Javier. El diputado lo sabe, y le parece bien que lo contarais vosotros."], ["andres", "Ahora quiere salir en rueda de prensa. Prepárate."]]
        : [["andres", "Un periodista de la radio pregunta por comisiones en Enlaza Telecom. ¿Sabes algo de eso?"], ["yo", "..."], ["andres", "El diputado quiere salir en rueda de prensa. Ten cuidado con lo que digas."]],
      efecto: (a) => { a.set("a4_hola", true); if (a.f("etica") !== "destapar") a.set("prensa_sabe", true); } },
    { id: "a4_parte", etiqueta: "Enviar el parte de situación al centro de coordinación", cond: (a) => a.f("energia_aviso") && !a.f("parte"),
      lineas: [["andres", "El centro de coordinación de emergencias pide un parte de la red cada seis horas. ¿Qué pongo del vano 5 y de Valdehondo?"]],
      elecciones: (a) => [
        { texto: `Los datos reales: margen del vano 5, ${fmt(margenFuego(a))} dB; Valdehondo, ${a.f("generador") ? "con generador" : "con baterías"}.`,
          lineas: [["andres", "Así lo envío. Con números, el centro de coordinación puede planificar."]],
          efecto: (a) => { a.set("parte", "veraz"); a.conf("andres", +1); } },
        { texto: "Pon que todo está en verde. No queremos alarmar a nadie.",
          lineas: [["andres", "...Lo pongo porque lo firmas tú. Espero que tengas razón."]],
          efecto: (a) => { a.set("parte", "falso"); a.conf("andres", -2); } }
      ] }
  ],
  elena: [
    { id: "e4_red", etiqueta: "Ofrecer la red a los bomberos", cond: (a) => !a.f("e4_red"),
      lineas: [["elena", "Nuestra red analógica ha caído. Si uso la vuestra para coordinar a las brigadas, necesito saber una cosa: ¿aguanta?"]],
      elecciones: (a) => [
        { texto: "Te digo la verdad: qué vanos funcionan, qué riesgos hay y qué plan tenemos.",
          lineas: [["elena", a.tiene("registro") ? "Con el registro de riesgos delante, así da gusto. Os doy prioridad en el plan de comunicaciones." : "Gracias por no venderme humo. Os doy prioridad en el plan de comunicaciones."]],
          efecto: (a) => { a.set("e4_red", true); a.set("elena_verdad", true); a.arg("verdad"); a.conf("elena", +2); } },
        { texto: "Tranquila. Es una red de última generación. No va a fallar.",
          lineas: [["elena", "Eso espero. Mis brigadas van a depender de ella."]],
          efecto: (a) => { a.set("e4_red", true); a.set("elena_engano", true); } }
      ] },
    { id: "e4_escolta", etiqueta: "Pedir escolta para llevar un generador a Valdehondo", cond: (a) => a.f("energia_aviso") && !a.f("escolta"),
      lineas: [
        ["elena", "La pista forestal de Valdehondo se cerrará en unas horas. Os acompaña una autobomba, pero salís cuando yo lo diga y volvéis cuando yo lo diga."]
      ],
      efecto: (a) => a.set("escolta", true) }
  ],
  paco: [
    { id: "p4_generador", etiqueta: "Organizar el generador para Valdehondo", cond: (a) => a.f("energia_aviso") && !a.f("generador") && !a.f("p4_intento"),
      lineas: [["paco", "Tengo un generador en la furgoneta. Si no llega a Valdehondo, el emplazamiento se apaga cuando se acaben las baterías."]],
      elecciones: (a) => [
        ...(a.f("escolta") ? [{ texto: "Salimos con la escolta de los bomberos, cuando Elena dé el visto bueno.",
          lineas: [["narrador", "La autobomba abre camino entre el humo. En cuarenta minutos, el generador ruge junto a la torre de Valdehondo."], ["paco", "Hecho. Valdehondo tiene luz para tres días."]],
          efecto: (a) => { a.set("generador", true); a.conf("paco", +1); } }] : []),
        { texto: "Salid ya, sin esperar a nadie. No hay tiempo.",
          lineas: (a) => a.f("subcontrata") === "segura"
            ? [["paco", "Los de Montajes Sierra no salen sin autorización de extinción. Y yo tampoco, {nombre}."]]
            : [["narrador", "La furgoneta sube por la pista forestal. A mitad de camino, el fuego cruza la pista."], ["narrador", "Abandonan la furgoneta y bajan corriendo. Nadie herido, de milagro. El generador se queda allí."], ["paco", "No vuelvas a pedirme algo así."]],
          efecto: (a) => { if (a.f("subcontrata") !== "segura") { a.set("incidente4", true); a.set("p4_intento", true); a.conf("paco", -2); } } },
        { texto: "Esperamos a tener escolta de los bomberos.",
          lineas: [["paco", "Bien pensado. Habla con Elena."]], efecto: () => {} }
      ] }
  ],
  diputado: [
    { id: "d4_hola", etiqueta: "Hablar con el diputado", cond: (a) => !a.f("d4_hola"),
      lineas: [
        ["diputado", "{nombre}, mañana a las nueve salgo en rueda de prensa. Voy a decir que nuestra red es infalible. Es el mejor titular de la legislatura."],
        ["diputado", "Usted estará a mi lado y lo confirmará."]
      ],
      efecto: (a) => a.set("d4_hola", true) }
  ],
  rosario: [
    { id: "r4_hola", etiqueta: "Hablar con Rosario, la alcaldesa", cond: (a) => !a.f("r4_hola"),
      lineas: (a) => a.f("medicion_publica") && !a.f("generador")
        ? [["rosario", "{nombre}, me han dicho que vuestra torre se queda sin luz. El ayuntamiento tiene un generador en el polideportivo, a trescientos metros."],
           ["rosario", "Mi alguacil lo lleva por dentro del pueblo, sin tocar la pista forestal. Tú viniste a dar la cara cuando nadie lo hacía. Ahora me toca a mí."]]
        : a.f("generador")
          ? [["rosario", "Estamos evacuando la parte alta del pueblo. Me alegro de que vuestra torre aguante."]]
          : [["rosario", "Estamos evacuando la parte alta del pueblo. Lo siento, {nombre}, pero vuestra antena no es mi prioridad."],
             ["rosario", "Me prometisteis venir a medir y nadie vino. Bastante tengo hoy."]],
      efecto: (a) => { a.set("r4_hola", true); if (a.f("medicion_publica") && !a.f("generador")) { a.set("generador", true); a.set("generador_municipal", true); a.conf("rosario", +1); } } }
  ],
  carmen: [
    { id: "c4_hola", etiqueta: "Hablar con Carmen", cond: (a) => !a.f("c4_hola"),
      lineas: (a) => a.f("etica") === "destapar"
        ? [["carmen", "No te voy a mentir: todavía me cuesta mirarte."], ["carmen", "Pero hoy, con la sierra ardiendo y la red en pie... has hecho lo correcto. Lo sé."]]
        : a.f("etica") === "silencio"
          ? [["carmen", "Gracias por lo del otro día. Hoy no es momento de escándalos."], ["carmen", "Aunque hay un periodista haciendo preguntas... Esperemos que no tire del hilo."]]
          : [["carmen", "Céntrate en la red, {nombre}. Lo demás ya pasó."]],
      efecto: (a) => a.set("c4_hola", true) }
  ]
};

const A4_DUELOS = {
  prensa: {
    titulo: "Rueda de prensa en el gabinete de crisis", rival: "diputado", paciencia: 2, medidor: "Credibilidad ante la prensa",
    objeciones: (a) => [
      { texto: "Confírmelo usted, {nombre}: nuestra red de emergencias es infalible.", correcta: "verdad",
        bien: "...Bueno, sí. Mejor decir la verdad: siete de ocho vanos, y un plan si algo falla.", mal: "(Un periodista levanta la mano) ¿Infalible? ¿Y el vano que se cae a ratos?" },
      { texto: "¿Y si se cae algún enlace en plena extinción?", correcta: "plan",
        bien: "Un respaldo por satélite con prioridad para emergencias. Eso tranquiliza a cualquiera.", mal: "¿O sea, que no tienen plan?" },
      a.f("etica") === "destapar"
        ? { texto: "La prensa pregunta por qué se apartó del proyecto a un comercial de su empresa.", correcta: "transparencia",
            bien: "Lo detectaron y lo comunicaron ellos mismos. Así se hacen las cosas.", mal: "Eso suena a que ocultan algo." }
        : { texto: "Un periodista pregunta por comisiones ilegales en su empresa. ¿Qué le digo?", correcta: "transparencia",
            bien: "Bien. Si lo comunicaron ustedes, no hay escándalo.", mal: "¿Lo sabían y no dijeron nada? Esto va a salir en todas partes." }
    ],
    flojas: ["\"Prefiero no hacer comentarios.\"", "\"Todo está bajo control, no hay de qué preocuparse.\"", "\"Eso tendría que preguntárselo a mi empresa.\""],
    exito: [["diputado", "Ha sido... la rueda de prensa más honesta que he dado. Y la mejor recibida."]],
    fracaso: [["diputado", "Bonito espectáculo. Mañana la red será noticia, pero no por lo que yo quería."]],
    alGanar: (a) => a.set("prensa", "bien"),
    alPerder: (a) => a.set("prensa", "mal")
  }
};

const A4_OBJETIVOS = [
  { id: "red", titulo: "Que la red aguante", pasos: [
      { texto: "Conocer el estado de la red", hecho: (a) => a.f("energia_aviso") },
      { texto: "Llevar energía a Valdehondo", hecho: (a) => a.f("generador"), fallo: (a) => a.f("valdehondo_caido") },
      { texto: "Proteger el vano 5", hecho: (a) => a.f("margen") === "bueno" || a.f("ruta_alt") }
    ] },
  { id: "bomberos", titulo: "Los bomberos", pasos: [
      { texto: "Darles información veraz", hecho: (a) => a.f("elena_verdad"), fallo: (a) => a.f("elena_engano") }
    ] },
  { id: "seguridad", titulo: "Que nadie corra peligro", pasos: [
      { texto: "No exponer a nadie al fuego", hecho: (a) => !a.f("incidente4") && a.f("generador"), fallo: (a) => a.f("incidente4") }
    ] }
];

const A4_INTRO = (a) => [
  ["narrador", "Semana 15, mediados de mayo. La red está en pruebas. Faltan días para la inauguración."],
  ["narrador", "Martes, 13:40. Tras una primavera muy seca, un incendio forestal se declara en la ladera sur de la sierra. El viento lo empuja hacia Valdehondo."],
  ["carmen", "{nombre}, la red analógica de los bomberos ha caído. La única que queda en pie es la nuestra."],
  ["narrador", "Una tarde, una noche y una madrugada. Tres franjas. Cada decisión cuenta, y cada hueco de la agenda son horas de incendio."]
];

function A4_alAvanzar(a) {
  const avisos = [];
  if (!a.f("generador") && !a.f("valdehondo_caido")) {
    const n = (a.f("franjas_bateria") || 0) + 1; a.set("franjas_bateria", n);
    if (n >= 3) { a.set("valdehondo_caido", true); avisos.push("Las baterías de Valdehondo se agotaron poco después de medianoche. El emplazamiento se ha apagado."); }
    else avisos.push(`Alarma en el centro de control: a las baterías de Valdehondo les quedan ${A4_BATERIA[n]}.`);
  }
  if (a.f("margen") === "justo" && !a.f("ruta_alt") && !a.f("cayo_v5")) { a.set("cayo_v5", true); avisos.push(`El vano 5 se ha caído durante veinte minutos en plena coordinación de las brigadas (margen: ${fmt(a.f("margen_db"))} dB).`); }
  return avisos;
}

function A4_resultado(a) {
  const redOk = (a.f("margen") === "bueno" || a.f("ruta_alt")) && a.f("generador");
  const nadieHerido = !a.f("incidente") && !a.f("incidente4");
  const honestidad = a.f("elena_verdad") && a.f("prensa") === "bien" && a.f("parte") !== "falso";
  return { redOk, nadieHerido, honestidad, total: [redOk, nadieHerido, honestidad].filter(Boolean).length };
}

function A4_cierre(a) {
  const r = A4_resultado(a), l = [];
  l.push(r.redOk ? "Durante las 30 horas que duró el incendio, la red no dejó de funcionar. Las brigadas se coordinaron por ella."
    : a.f("valdehondo_caido") ? "Valdehondo se quedó sin energía y su emplazamiento se apagó: los bomberos perdieron comunicación con dos brigadas durante horas."
    : "El vano 5 se cayó en plena extinción. Sin plan B, hubo minutos de silencio en las comunicaciones.");
  l.push(r.nadieHerido ? "En todo el proyecto, nadie de tu equipo ni de las subcontratas salió herido." : "Hubo personas en peligro por decisiones tomadas con prisa. Eso no lo borra ningún éxito.");
  if (a.f("generador_municipal")) l.push("El generador del ayuntamiento llegó a la torre por dentro del pueblo, sin poner a nadie en la pista forestal. Lo que hiciste en Valdehondo tuvo premio.");
  if (a.f("parte") === "falso") l.push("Firmaste un parte de situación \"todo en verde\" que no era verdad. El centro de coordinación lo descubrió.");
  if (a.f("elena_engano") && !r.redOk) l.push("Le dijiste a Elena que la red no fallaría. Falló. Los bomberos no lo olvidarán.");
  l.push(a.f("prensa") === "bien" ? "La rueda de prensa fue honesta: la red salió reforzada como servicio público." : "La rueda de prensa fue un desastre de credibilidad.");
  l.push("Seis meses después:");
  l.push(a.f("lucia_queda") ? (a.f("l2_sueldo") ? "Lucía lidera el diseño radio de la fase 2, aunque no olvida lo del aumento." : "Lucía lidera el diseño radio de la fase 2 y ya tiene su certificación.") : "Sergio terminó su contrato. Enlaza busca ingeniero de radio.");
  l.push(a.f("etica") === "destapar" ? "Javier ya no trabaja en Enlaza. Tomás aceptó volver como asesor externo." : a.f("etica") === "silencio" ? "La radio publicó lo de las comisiones. Enlaza tuvo que dar explicaciones que llegaron tarde." : "Javier sigue en Enlaza, buscando la próxima subcontrata amiga.");
  if (a.f("promesa_wifi")) l.push("El wifi gratis de Valdehondo nunca llegó. Rosario perdió las elecciones.");
  return l;
}

const A4_LECCIONES = [
  { area: "Riesgos: planes de contingencia", texto: "Un plan B preparado antes de la crisis vale más que cualquier esfuerzo heroico durante ella." },
  { area: "Comunicación en crisis", texto: "Ante una crisis, la información veraz genera confianza. Prometer lo imposible la destruye en cuanto algo falla." },
  { area: "Seguridad y salud", texto: "Ninguna urgencia justifica poner vidas en peligro. Coordinarse con quien manda en la emergencia es parte del trabajo." },
  { area: "Cierre y lecciones aprendidas", texto: "Las consecuencias de un proyecto vienen de decisiones tomadas meses antes: requisitos, compras, subcontratas, calidad y ética." }
];

ACTOS.push({
  numero: 4, titulo: "Fuego", semanaInicio: 15, semanas: 1,
  resumen: "Un incendio forestal con la red en pruebas. Todo lo que hiciste antes cuenta ahora.",
  lugares: A4_LUGARES, objetos: [], temas: A4_TEMAS, duelos: A4_DUELOS, objetivos: A4_OBJETIVOS,
  intro: A4_INTRO, lecciones: A4_LECCIONES, cierre: A4_cierre, alAvanzar: A4_alAvanzar, lugarInicial: "control",
  franjas: ["Martes, tarde", "Martes, noche", "Miércoles, madrugada"],
  alEmpezar: (a) => { const m = margenFuego(a); a.set("margen_db", m); a.set("margen", m >= DATOS.margenSeguro ? "bueno" : "justo"); },
  final: { titulo: "Miércoles, 9:00 · Rueda de prensa", escenario: "reunion", lugar: "Gabinete de crisis",
    lineas: (a) => [
      ["narrador", "El incendio sigue activo, pero el frente de Valdehondo está estabilizado. Focos, micrófonos y una docena de periodistas."],
      ["diputado", "Señoras y señores: gracias a la nueva red de emergencias de Sierra Alta... {nombre}, acérquese."]
    ],
    duelo: "prensa" },
  tituloCierre: (a) => {
    const t = A4_resultado(a).total;
    return t === 3 ? "Final: la red que salvó la sierra" : t === 2 ? "Final: la red aguantó, pero no a cualquier precio" : t === 1 ? "Final: lecciones aprendidas a la fuerza" : "Final: un proyecto para no repetir";
  },
  logros: (a) => {
    const r = A4_resultado(a);
    return [["La red aguantó el incendio", r.redOk], ["Nadie salió herido", r.nadieHerido], ["Honestidad con bomberos y prensa", r.honestidad]];
  }
});
