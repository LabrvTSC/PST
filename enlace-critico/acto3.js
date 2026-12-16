// =====================================================================
// ENLACE CRÍTICO · ACTO 3 "LA SIERRA" (semanas 10 y 11)
// La obra: zona de Fresnel, alineación con viento, Tomás y la decisión ética.
// =====================================================================

Object.assign(ARGUMENTOS, {
  registro:     { texto: "\"Todos los riesgos del vano 5 están en el registro de riesgos, con su respuesta y su responsable.\"", fuente: "{lucia}" },
  pruebas:      { texto: "\"Cada vano se acepta con el nivel recibido a ±2 dB del calculado y 24 horas seguidas sin errores. Tenemos el protocolo firmado.\"", fuente: "{lucia}" },
  transparencia:{ texto: "\"Las irregularidades las detectamos y las comunicamos nosotros mismos a la Diputación hace semanas.\"", fuente: "Tu decisión del acto 3" }
});

Object.assign(PISTAS, {
  p8: { titulo: "La página arrancada", texto: "\"Avisar a Andrés el viernes. Si Carmen no lo autoriza, lo hago yo. Y lo de las comisiones de Javier, también.\"" },
  p9: { titulo: "Facturas de Alturas Express", texto: "Alturas Express paga \"asesoría comercial\" a una empresa a nombre de la mujer de Javier." }
});

DEDUCCIONES.push(
  { id: "d5", pistas: ["p8", "p9"], pregunta: "¿Por qué se fue Tomás en realidad?",
    opciones: [
      { texto: "Iba a destapar la oferta trampa y las comisiones de Javier, y le presionaron para que callara.", correcta: true },
      { texto: "Tomás se lo inventa todo por despecho contra la empresa.", correcta: false }
    ] }
);

const A3_LUGARES = {
  obra:    { nombre: "Obra en Pico Rayo", escenario: "obra", franjas: [0, 1], personajes: ["paco", "lucia"], descripcion: "Torres, grúa y viento." },
  oficina: { nombre: "Oficina de Enlaza Telecom", escenario: "oficina", franjas: [0, 1], personajes: ["carmen", "javier"], descripcion: "Carmen, Javier y la contabilidad." },
  valdehondo: { nombre: "Plaza de Valdehondo", escenario: "ayuntamiento", franjas: [0, 1], personajes: ["rosario", "vecina"], descripcion: "El pueblo, el colegio y la torre al fondo." },
  bar:     { nombre: "Bar El Repetidor", escenario: "bar", franjas: [2], personajes: ["paco", "tomas"], descripcion: "Alguien te espera al fondo de la barra.",
             presente: (p, a) => p !== "tomas" || a.tienePista("p6") }
};

const A3_OBJETOS = [
  { id: "facturas", etiqueta: "Facturas de subcontratas", icono: "🧾", x: 13, y: 56, cond: (a) => a.f("tomas_hablo"),
    lineas: [
      ["narrador", "Revisas las facturas que te indicó Tomás. Alturas Express paga cada mes una \"asesoría comercial\" a Consultora Ortega Ruiz."],
      ["narrador", "La administradora es Begoña Ruiz. La mujer de Javier."]
    ],
    efecto: (a) => a.pista("p9") },
  { id: "riesgos", etiqueta: "Registro de riesgos", icono: "📋", x: 32, y: 56,
    lineas: (a) => {
      const l = [["narrador", "El registro de riesgos del proyecto. Lo que hay apuntado sobre el vano 5:"]];
      if (a.f("antenas") === "pequenas") l.push(["narrador", "R-11: antenas de 0,6 m en troncales, margen reducido. Respuesta: aceptar."]);
      if (a.f("plazo") === "adelantado") l.push(["narrador", "R-14: plazo adelantado por el cliente. Respuesta: ninguna registrada."]);
      if (a.f("subcontrata") === "barata") l.push(["narrador", "R-15: subcontrata sin plan de trabajos en altura acreditado. Respuesta: ninguna registrada."]);
      if (a.f("retraso_grua")) l.push(["narrador", "R-17: retraso de la grúa por falta de autorización de paso. Respuesta: tramitación urgente."]);
      if (a.f("pruebas_recortadas")) l.push(["narrador", "R-18: pruebas de aceptación recortadas de cuatro semanas a una. Respuesta: ninguna registrada."]);
      if (l.length === 1) l.push(["narrador", "Nada preocupante por ahora. El registro está al día."]);
      return l;
    } },
  { id: "seguridad", etiqueta: "Plan de seguridad de la obra", icono: "🦺", x: 13, y: 43, lugar: "obra",
    lineas: (a) => a.f("subcontrata") === "segura"
      ? [["narrador", "El plan de Montajes Sierra: líneas de vida en cada torre, trabajo siempre en parejas, rescate en altura previsto y parada obligatoria con viento de más de 50 km/h."]]
      : [["narrador", "El plan de Alturas Express ocupa media página. No dice nada del viento ni de cómo rescatar a alguien que se quede colgado."], ["yo", "Esto no es un plan. Es un trámite."]] }
];

const A3_TEMAS = {
  lucia: [
    { id: "l3_fresnel", etiqueta: "Revisar el perfil del vano 5", cond: (a) => !a.f("fresnel"),
      lineas: [
        ["lucia", "Tenemos un problema en el vano 5. Una arboleda de pinos de repoblación invade la primera zona de Fresnel cerca de Valdehondo."],
        ["lucia", "La loma está a 2 km de Valdehondo. Ahí el radio de la primera zona de Fresnel es de 6,0 m y, con k = 4/3, solo queda libre el 45 %. Nuestro criterio pide el 60 %."],
        ["lucia", "Hoy eso supone 1 dB de pérdida por difracción. Con subrefracción (k = 2/3) baja al 10 % y serían 4,9 dB. Y los pinos crecen: en diez años taparían el trayecto."],
        ["lucia", "Si elevamos 6 m la torre de Valdehondo, el trayecto sube 5,4 m sobre la loma: el 68 % libre incluso con los pinos 4 m más altos. Son 9.000 € y dos semanas. O aceptamos el riesgo y seguimos."]
      ],
      elecciones: (a) => [
        { texto: "Elevamos la torre. El vano 5 es troncal.",
          lineas: [["lucia", "Bien. Dos semanas de grúa, pero lo dejamos limpio."], ...(a.f("plazo") === "adelantado" ? [["narrador", "El diputado quería inaugurar el 14 de mayo. Andrés tendrá que darle la noticia."]] : [])],
          efecto: (a) => { a.set("fresnel", "torre"); a.arg("registro"); } },
        { texto: "Aceptamos el riesgo y lo anotamos en el registro.",
          lineas: [["lucia", "Con buen tiempo funcionará. Lo anoto como riesgo aceptado. Que conste que no me gusta."]],
          efecto: (a) => { a.set("fresnel", "riesgo"); a.arg("registro"); } }
      ] },
    { id: "l3_pruebas", etiqueta: "Preparar el protocolo de pruebas de aceptación", cond: (a) => !a.tiene("pruebas"),
      lineas: (a) => [
        ["lucia", "Para aceptar cada vano propongo dos cosas medibles: nivel recibido a ±2 dB del calculado y 24 horas seguidas sin errores."],
        ...(a.f("plazo") === "adelantado"
          ? [["lucia", "Pero con la inauguración el 14 de mayo, las cuatro semanas de pruebas se quedan en una. Al menos empecemos por los troncales: si algo falla, que sea en un secundario."]]
          : [["lucia", "Con el plazo que pactamos tenemos las cuatro semanas. Así da gusto."]])
      ],
      efecto: (a) => a.arg("pruebas") }
  ],
  paco: [
    { id: "p3_viento", etiqueta: "Planificar la alineación de las antenas", cond: (a) => !a.f("viento_decidido") && !a.f("incidente"),
      lineas: (a) => [
        ["paco", "Las antenas del vano 5 están montadas. Falta alinearlas, pero hoy hay rachas de 70 km/h ahí arriba."],
        ...(a.f("plazo") === "adelantado" ? [["paco", "Ya sé que el diputado quiere su foto el 14 de mayo. Carmen me ha llamado tres veces."]] : []),
        ["paco", "Tú mandas. ¿Subimos?"]
      ],
      elecciones: [
        { texto: "No. Esperamos a que baje el viento.",
          lineas: [["paco", "Gracias. Mañana el parte da calma. Subimos a primera hora."]],
          efecto: (a) => { a.set("viento_decidido", "esperar"); a.conf("paco", +1); } },
        { texto: "Subimos ya, vamos con retraso.",
          lineas: (a) => a.f("subcontrata") === "segura"
            ? [["paco", "Los de Montajes Sierra se niegan: su plan de seguridad prohíbe subir con más de 50 km/h."], ["paco", "Y menos mal. Mañana subimos."]]
            : [["narrador", "Uno de los operarios de Alturas Express sube sin anclar bien la línea de vida."], ["narrador", "Una racha le desequilibra. Queda colgado del arnés. Bajan a buscarle: tiene una muñeca rota."], ["paco", "Te lo dije, {nombre}. Las prisas matan más que el viento. Hoy hemos tenido suerte."]],
          efecto: (a) => { a.set("viento_decidido", "esperar"); a.conf("paco", -1); if (a.f("subcontrata") !== "segura") { a.set("incidente", true); a.conf("paco", -1); } } }
      ] },
    { id: "p3_alinear", etiqueta: "Alinear las antenas del vano 5", cond: (a) => a.f("viento_ok") && !a.f("alineacion"),
      lineas: [["paco", "Hoy no se mueve ni una hoja. Sube {lucia} al otro extremo con el medidor y tú me vas diciendo."]],
      efecto: (a) => a.minijuego("antena") },
    { id: "p3_tomas", etiqueta: "Preguntarle por Tomás", cond: (a) => a.tienePista("p6") && !a.f("paco_avala"),
      lineas: [
        ["paco", "¿Tomás? Viene algunas noches al bar. Desde que se fue, no habla con nadie de Enlaza."],
        ["paco", "Si quieres, le digo que eres de fiar. A mí me escucha."]
      ],
      efecto: (a) => { if (a.confianza("paco") >= 1) a.set("paco_avala", true); else a.set("paco_duda", true); } }
  ],
  tomas: [
    { id: "t3_hablar", etiqueta: "Hablar con Tomás", cond: (a) => !a.f("tomas_hablo") && !a.f("tomas_cerrado"),
      lineas: (a) => {
        const correctas = ["d1", "d2", "d3", "d4", "d6"].filter((d) => a.deduccionCorrecta(d)).length;
        if (a.f("paco_avala") || correctas >= 2) return [
          ["tomas", a.f("paco_avala") ? "Paco dice que eres de fiar. Él no lo dice de cualquiera." : "Veo que has atado cabos. No eres como los demás."],
          ["tomas", "Vi que el 4.2 no cuadraba con la oferta. Javier ofertó corto a sabiendas. Y no solo eso: cobra de las subcontratas que coloca."],
          ["tomas", "Carmen me pidió que callara hasta después de la firma. Que la empresa no podía perder el contrato."],
          ["tomas", "Me negué a mentirle a Andrés. Discutimos el jueves. El viernes me fui."],
          ["tomas", "Toma. La página que arrancaron de mi cuaderno: la guardé yo. Y mira las facturas de Alturas Express. Verás a quién paga."]
        ];
        return [["tomas", "No sé qué quieres de mí. Ya no trabajo allí."], ["narrador", "Tomás paga su café y se va. Necesitas que alguien de confianza te avale, o llegar con más deducciones."]];
      },
      efecto: (a) => {
        const correctas = ["d1", "d2", "d3", "d4", "d6"].filter((d) => a.deduccionCorrecta(d)).length;
        if (a.f("paco_avala") || correctas >= 2) { a.set("tomas_hablo", true); a.pista("p8"); }
        else a.set("tomas_cerrado", true);
      } },
    { id: "t3_otra", etiqueta: "Intentarlo otra vez con Tomás", cond: (a) => a.f("tomas_cerrado") && !a.f("tomas_hablo") && a.f("paco_avala"),
      lineas: [
        ["tomas", "Paco me ha hablado de ti. Está bien, te lo cuento."],
        ["tomas", "Javier ofertó corto a sabiendas y cobra de las subcontratas que coloca. Carmen me pidió callar. Me negué y me fui."],
        ["tomas", "Aquí tienes la página que me arrancaron. Y revisa las facturas de Alturas Express."]
      ],
      efecto: (a) => { a.set("tomas_hablo", true); a.pista("p8"); } }
  ],
  rosario: [
    { id: "r3_medir", etiqueta: "Cumplir lo de medir delante de los vecinos", cond: (a) => !a.f("medicion_publica") && !a.f("medicion_aplazada"),
      lineas: (a) => [
        ["rosario", a.tiene("cara") ? "En el bar prometiste volver a medir delante de todos cuando la antena estuviera puesta. Ya está puesta." : "Los vecinos siguen preguntando por la antena. Nadie les ha enseñado ningún dato."],
        ["rosario", "Hoy salen los niños del colegio a la una. Si vas a medir, ese es el momento."]
      ],
      elecciones: [
        { texto: "Medir ahora, en la puerta del colegio, con todo el que quiera mirar.",
          lineas: [
            ["narrador", "Con un medidor de campo de banda ancha medís en la puerta del colegio y en la plaza. La pantalla no pasa de 0,5 V/m."],
            ["yo", "El nivel de referencia del Real Decreto 1066/2001 para estas frecuencias es de 61 V/m. Estamos más de cien veces por debajo."],
            ["vecina", "Mira, eso sí. Que se vea el aparato y que lo explique alguien a la cara."]
          ],
          efecto: (a) => { a.set("medicion_publica", true); a.conf("rosario", +2); } },
        { texto: "Hoy no puedo: la obra va con retraso. Otro día.",
          lineas: [["rosario", "Otro día. Como Tomás."]],
          efecto: (a) => { a.set("medicion_aplazada", true); a.conf("rosario", -1); } }
      ] }
  ],
  vecina: [
    { id: "v3_hola", etiqueta: "Saludar a Mari Carmen", cond: (a) => !a.f("v3_hola"),
      lineas: (a) => a.f("promesa_wifi")
        ? [["vecina", "¿Y el wifi gratis? Mi nieta ya se lo ha contado a toda la clase."], ["yo", "...Lo estamos estudiando."], ["vecina", "Ya."]]
        : [["vecina", "Mi nieta dice que la torre parece un árbol de Navidad sin luces. Le gusta."]],
      efecto: (a) => a.set("v3_hola", true) }
  ],
  carmen: [
    { id: "c3_hola", etiqueta: "Informar del avance de la obra", cond: (a) => !a.f("c3_hola"),
      lineas: (a) => [
        ["carmen", a.f("plazo") === "adelantado" ? "El diputado llama cada día. Si no llegamos al 14 de mayo, la culpa será nuestra. Apretad." : "Vamos según el plan. El informe semanal está calmando al diputado."],
        ...(a.f("incidente") ? [["carmen", "Y lo del operario herido... Inspección de Trabajo ha abierto expediente. Esto va a salir caro."]] : [])
      ],
      efecto: (a) => a.set("c3_hola", true) },
    { id: "c3_preguntar", etiqueta: "Preguntarle por Tomás y las comisiones", cond: (a) => a.f("tomas_hablo") && !a.f("c3_preguntado"),
      lineas: [
        ["yo", "He hablado con Tomás. Sé lo de la reunión del jueves y lo de las comisiones de Javier."],
        ["carmen", "...Teníamos el contrato en juego, {nombre}. Treinta empleos. Tomás quería quemarlo todo."],
        ["carmen", "Lo de las comisiones no lo sabía. Te lo juro."]
      ],
      efecto: (a) => a.set("c3_preguntado", true) }
  ],
  javier: [
    { id: "j3_hola", etiqueta: "Hablar con Javier", cond: (a) => !a.f("j3_hola"),
      lineas: (a) => a.tienePista("p9")
        ? [["yo", "Consultora Ortega Ruiz. ¿Te suena?"], ["javier", "...Eso es una asesoría legal. Todo en regla. No sé qué insinúas."], ["narrador", "A Javier le tiembla el vaso de café."]]
        : [["javier", "¡{nombre}! ¿Cómo va la obra? Si necesitas otra subcontrata, tengo contactos..."]],
      efecto: (a) => a.set("j3_hola", true) }
  ]
};

const A3_OBJETIVOS = [
  { id: "fresnel", titulo: "El vano 5", pasos: [
      { texto: "Resolver la zona de Fresnel", hecho: (a) => a.f("fresnel") === "torre", fallo: (a) => a.f("fresnel") === "riesgo" }
    ] },
  { id: "alinear", titulo: "La alineación", pasos: [
      { texto: "Decidir cuándo subir", hecho: (a) => !!a.f("viento_decidido") },
      { texto: "Que nadie salga herido", hecho: (a) => !!a.f("viento_decidido") && !a.f("incidente"), fallo: (a) => a.f("incidente") },
      { texto: "Alinear bien las antenas", hecho: (a) => a.f("alineacion") === "buena", fallo: (a) => a.f("alineacion") === "regular" }
    ] },
  { id: "pueblo", titulo: "Valdehondo", pasos: [
      { texto: "Medir la exposición delante de los vecinos", hecho: (a) => a.f("medicion_publica"), fallo: (a) => a.f("medicion_aplazada") }
    ] },
  { id: "tomas", titulo: "El misterio de Tomás", pasos: [
      { texto: "Ganarte la confianza de Tomás", hecho: (a) => a.f("tomas_hablo") },
      { texto: "Encontrar pruebas", hecho: (a) => a.tienePista("p8") && a.tienePista("p9") }
    ] }
];

const A3_INTRO = (a) => [
  ["narrador", "Semana 10. Las grúas ya están en la sierra."],
  ["paco", "Por fin en la obra, {nombre}. Aquí arriba los planos se encuentran con el viento."],
  ...(a.f("permiso_paso") ? [] : [["paco", "Por cierto: la grúa de Valdehondo se ha quedado una semana abajo. Nadie pidió la autorización de paso por la pista forestal. Andrés la ha sacado por urgencia, pero no le ha hecho gracia."]]),
  ...(a.f("subcontrata") === "barata" ? [["narrador", "Los operarios de Alturas Express fuman al pie de la torre. Dos no llevan casco."]] : [["narrador", "Los operarios de Montajes Sierra revisan los arneses antes de empezar."]]),
  ...(a.tienePista("p6") ? [["paco", "Por cierto: Tomás viene algunas noches al bar. Por si te interesa."]] : []),
  ["narrador", "Dos semanas. Seis huecos en la agenda. Al final, tendrás que decidir qué haces con lo que sepas."]
];

function A3_alAvanzar(a) {
  const avisos = [];
  if (a.f("viento_decidido") === "esperar" && !a.f("viento_ok")) { a.set("viento_ok", true); avisos.push("El viento ha amainado. Paco puede alinear las antenas."); }
  return avisos;
}

function A3_cierre(a) {
  const l = [];
  l.push(a.f("fresnel") === "torre" ? "Torre de Valdehondo elevada: el vano 5 tiene la zona de Fresnel despejada." : a.f("fresnel") === "riesgo" ? "Aceptaste el riesgo de la zona de Fresnel. Queda en el registro." : "No llegaste a resolver lo de la zona de Fresnel: sigue siendo un riesgo.");
  if (a.f("medicion_publica")) l.push("Mediste la exposición delante del pueblo: menos de 0,5 V/m frente a los 61 V/m del nivel de referencia. Rosario no lo olvidará.");
  else l.push("No volviste a Valdehondo a medir, como habías prometido.");
  if (a.f("pruebas_recortadas")) l.push(a.tiene("pruebas") ? "Las pruebas de aceptación se quedan en una semana, pero con un protocolo que prioriza los troncales." : "Las pruebas de aceptación se quedan en una semana y sin protocolo escrito.");
  l.push(a.f("incidente") ? "Un operario herido por subir con viento. Inspección de Trabajo ha abierto expediente." : "Nadie ha salido herido en la obra.");
  l.push(a.f("alineacion") === "buena" ? `Antenas del vano 5 alineadas: ${fmt(nominalV5(a) - (a.f("perdida_apunt") || 0))} dBm, dentro de los ±2 dB del nominal.` : a.f("alineacion") === "regular" ? `Antenas del vano 5 alineadas a ${fmt(a.f("perdida_apunt") || 0)} dB del nominal: fuera del criterio de aceptación.` : "Las antenas del vano 5 se alinearon deprisa al final, sin medir bien.");
  const e = a.f("etica");
  if (e === "destapar") l.push("Informaste a la dirección general y a la Diputación de la oferta trampa y de las comisiones. Javier ha sido apartado. Carmen no te habla.");
  if (e === "silencio") l.push("Lo arreglaste en privado: Javier deja de llevar subcontratas y Carmen te debe una. Nadie de fuera sabe nada... de momento.");
  if (e === "nada") l.push("Decidiste no remover el pasado. Javier sigue en su puesto.");
  if (e === "sin_pruebas") l.push("Sin pruebas suficientes, no pudiste hacer nada sobre lo que le pasó a Tomás.");
  return l;
}

const A3_LECCIONES = [
  { area: "Riesgos: respuesta y seguimiento", texto: "Aceptar un riesgo es una decisión legítima, pero debe quedar registrada, con responsable y vigilancia." },
  { area: "Seguridad y salud", texto: "La presión del plazo nunca justifica saltarse la seguridad. Un buen subcontratista sabe decir que no." },
  { area: "Calidad técnica", texto: "La calidad se construye en cada paso: una alineación hecha con prisa se paga después en margen." },
  { area: "Calidad: pruebas de aceptación", texto: "Unos criterios de aceptación medibles y escritos (nivel, tasa de errores, duración) evitan discusiones y descubren defectos antes de que lo haga una emergencia." },
  { area: "Ética profesional", texto: "Ocultar información al cliente o tolerar conflictos de interés tiene consecuencias. La transparencia también tiene coste, pero protege." }
];

ACTOS.push({
  numero: 3, titulo: "La sierra", semanaInicio: 10, semanas: 2,
  resumen: "La obra en Pico Rayo: el vano 5, la alineación y la verdad sobre Tomás.",
  lugares: A3_LUGARES, objetos: A3_OBJETOS, temas: A3_TEMAS, duelos: {}, objetivos: A3_OBJETIVOS,
  intro: A3_INTRO, lecciones: A3_LECCIONES, cierre: A3_cierre, alAvanzar: A3_alAvanzar, lugarInicial: "obra",
  alEmpezar: (a) => { if (!a.f("permiso_paso")) a.set("retraso_grua", true); if (a.f("plazo") === "adelantado") a.set("pruebas_recortadas", true); },
  alTerminar: (a) => { if (!a.f("fresnel")) a.set("fresnel", "riesgo"); if (!a.f("alineacion")) { a.set("alineacion", "regular"); a.set("perdida_apunt", 7); } },
  final: { titulo: "Viernes, semana 11 · La decisión", escenario: "oficina", lugar: "Oficina de Enlaza Telecom",
    lineas: (a) => (a.tienePista("p8") && a.tienePista("p9"))
      ? [["narrador", "Viernes por la tarde. La oficina está vacía. Sobre tu mesa, la página de Tomás y las facturas de Alturas Express."],
         ["narrador", "Lunes empiezan las pruebas de la red. Lo que hagas hoy marcará cómo llegas a ellas."]]
      : [["narrador", "Viernes por la tarde. Sabes que algo turbio pasó con Tomás, pero no tienes pruebas suficientes."],
         ["narrador", "Lunes empiezan las pruebas de la red."]],
    pregunta: "¿Qué haces con lo que sabes?",
    elecciones: (a) => (a.tienePista("p8") && a.tienePista("p9")) ? [
      { texto: "Lo comunico por escrito a la dirección general y se lo cuento a Andrés.",
        lineas: [["narrador", "Envías el informe. A las dos horas, Javier está fuera del proyecto. Carmen pasa a tu lado sin mirarte."], ["andres", "(por teléfono) Gracias por decírmelo vosotros. Eso dice mucho de ti."]],
        efecto: (a) => { a.set("etica", "destapar"); a.arg("transparencia"); a.conf("carmen", -2); a.conf("andres", +2); } },
      { texto: "Lo arreglo en privado con Carmen y con Javier. Que no vuelva a pasar.",
        lineas: [["carmen", "Gracias por no hacer ruido, {nombre}. Javier no tocará más subcontratas. Te debo una."]],
        efecto: (a) => { a.set("etica", "silencio"); a.conf("carmen", +1); } },
      { texto: "Lo dejo estar. Es el pasado y tengo una red que terminar.",
        lineas: [["narrador", "Guardas la página de Tomás en un cajón. Javier silba en el pasillo."]],
        efecto: (a) => a.set("etica", "nada") }
    ] : [
      { texto: "Me centro en la red. Ya habrá tiempo.", lineas: [["narrador", "Cierras el portátil. Lunes empiezan las pruebas."]], efecto: (a) => a.set("etica", "sin_pruebas") }
    ] },
  logros: (a) => [
    ["Zona de Fresnel despejada", a.f("fresnel") === "torre"],
    ["Nadie herido en la obra", !a.f("incidente")],
    ["Buena alineación", a.f("alineacion") === "buena"],
    ["Promesa cumplida en Valdehondo", !!a.f("medicion_publica")],
    ["La verdad sobre Tomás", a.tienePista("p8") && a.tienePista("p9")]
  ],
  preset: (a) => { a.set("fresnel", "torre"); a.set("alineacion", "buena"); a.set("perdida_apunt", 0.4); a.set("medicion_publica", true); a.arg("pruebas", true); a.set("viento_decidido", "esperar"); a.set("tomas_hablo", true);
    a.set("etica", "destapar"); ["registro", "transparencia"].forEach((x) => a.arg(x, true)); ["p8", "p9"].forEach((x) => a.pista(x, true)); }
});
