// =====================================================================
// ENLACE CRÍTICO · ACTO 1 "LA HERENCIA"
// Solo contenido: se puede editar sin tocar motor.js.
//
// Convenciones:
// - Una línea de diálogo es [personaje, texto]. El texto puede usar {nombre}.
// - "a" es la API del motor dentro de cond/efecto:
//     a.f(clave)          -> valor de un flag
//     a.set(clave, valor) -> guarda un flag
//     a.arg(id)           -> añade un argumento al cuaderno
//     a.tiene(id)         -> ¿tienes ese argumento?
//     a.pista(id)         -> añade una pista al cuaderno
//     a.conf(pers, d)     -> cambia la confianza de un personaje
//     a.duelo(id)         -> lanza un duelo al terminar la conversación
// =====================================================================




// ------------------------------------------------------------------ LUGARES
const A1_LUGARES = {
  oficina:      { nombre: "Oficina de Enlaza Telecom", escenario: "oficina", franjas: [0, 1], personajes: ["carmen", "javier"],
                  descripcion: "Carmen, Javier y la mesa de Tomás." },
  sala:         { nombre: "Sala técnica", escenario: "sala", franjas: [0, 1], personajes: ["lucia"],
                  descripcion: "Donde trabaja Lucía." },
  ayuntamiento: { nombre: "Ayuntamiento de Valdehondo", escenario: "ayuntamiento", franjas: [0, 1], personajes: ["rosario"],
                  descripcion: "A 40 minutos, en la sierra." },
  bar:          { nombre: "Bar El Repetidor", escenario: "bar", franjas: [2], personajes: ["paco"],
                  descripcion: "Valdehondo. Paco para aquí al salir de la obra." }
};

// Objetos de la mesa de Tomás: se consultan gratis (no gastan franja).
const A1_OBJETOS = [
  { id: "pliego", etiqueta: "Pliego técnico", icono: "📄", x: 13, y: 56,
    lineas: (a) => [
      ["narrador", "Apartado 4.2 del pliego: \"La disponibilidad anual de cada vano será igual o superior al 99,99 %\"."],
      ["narrador", "Un 99,99 % son unos 53 minutos de corte al año. La oferta de Enlaza se calculó para 99,95 %: unas 4 horas y media."],
      ["narrador", "Debajo, la tabla de vanos de la oferta: troncales (1 y 5) a 15 GHz con antenas de 1,2 m; secundarios a 23 GHz con antenas de 0,6 m."],
      ["yo", "Cinco veces más exigente de lo que ofertamos. Esto no es un detalle."]
    ],
    efecto: (a) => { a.set("leido_pliego", true); } },
  { id: "cuaderno", etiqueta: "Cuaderno de Tomás", icono: "📓", x: 32, y: 56,
    lineas: (a) => [
      ["narrador", "Un cuaderno de tapas negras lleno de croquis de vanos. En la última página escrita:"],
      ["narrador", "\"4.2 ≠ oferta. Propuesta: separar troncales y secundarios. Troncales (vanos 1 y 5) a 99,99. Medir 12 meses con penalización.\""],
      ["narrador", "La página siguiente está arrancada. Quedan restos de papel en la espiral."],
      ["yo", "Tomás vio el problema. Y alguien no quería que se leyera lo que venía después."]
    ],
    efecto: (a) => { a.set("leido_cuaderno", true); a.arg("troncales"); a.set("idea_medicion", true); a.pista("p1"); } },
  { id: "calendario", etiqueta: "Agenda de Tomás", icono: "🗓️", x: 13, y: 43,
    lineas: (a) => [
      ["narrador", "La agenda de la semana pasada. El jueves, a las 17:00: \"Carmen + Javier: 4.2\"."],
      ["narrador", "El viernes está en blanco. Fue su último día."]
    ],
    efecto: (a) => { a.pista("p4"); } },
  { id: "correo", etiqueta: "Correo de Tomás", icono: "✉️", x: 32, y: 43,
    lineas: (a) => a.f("acceso_correo")
      ? [
        ["narrador", "En borradores, un correo sin enviar a Andrés Molina, fechado el jueves por la mañana:"],
        ["narrador", "\"Andrés: tengo que informarte de un problema en el apartado 4.2 antes de la reunión de arranque. Te llamo mañana.\""],
        ["narrador", "Nunca llegó a enviarlo."]
      ]
      : [["narrador", "El correo de Tomás pide contraseña. Carmen tendrá que darte acceso."]],
    efecto: (a) => { if (a.f("acceso_correo")) a.pista("p2"); } }
];

// ------------------------------------------------------------------ CONVERSACIONES
// Cada visita a un personaje es UNA reunión: gasta la franja. Dentro de esa
// reunión puedes tratar todos los temas disponibles.
const A1_TEMAS = {
  carmen: [
    { id: "carmen_hola", etiqueta: "¿Qué pasó con Tomás?", cond: (a) => !a.f("carmen_hola"),
      lineas: [
        ["carmen", "Tomás decidió irse. Motivos personales. No hay más que hablar."],
        ["carmen", "Lo importante es que la reunión de arranque con la Diputación es dentro de tres semanas. Quiero tres cosas para ese día:"],
        ["carmen", "El acta lista para firmar, el equipo completo y el emplazamiento de Valdehondo asegurado. Sin excusas."]
      ],
      efecto: (a) => a.set("carmen_hola", true) },
    { id: "correo", etiqueta: "Pedir acceso al correo de Tomás", cond: (a) => !a.f("acceso_correo"),
      lineas: [
        ["yo", "Necesitaría acceso al correo de Tomás, por si había algo pendiente con el cliente."],
        ["carmen", "Tiene sentido. Te lo activo ahora. Que no se pierda nada importante."],
        ["narrador", "Carmen tarda un segundo de más en sonreír."]
      ],
      efecto: (a) => a.set("acceso_correo", true) },
    { id: "formacion", etiqueta: "Pedir formación para Lucía", cond: (a) => a.f("sabe_lucia") && !a.f("formacion"),
      lineas: [
        ["yo", "Lucía necesita la certificación que Tomás le prometió. Si no, se va."],
        ["carmen", "¿Lucía? Hay presupuesto de formación desde enero. Nadie lo ha pedido."],
        ["carmen", "Mándame la solicitud y te la firmo hoy. No podemos perder a la mejor ingeniera de radio que tenemos."]
      ],
      efecto: (a) => { a.set("formacion", true); a.arg("formacion"); } },
    { id: "respaldo", etiqueta: "Pedir respaldo para el compromiso con el cliente", cond: (a) => a.f("coste") && a.f("idea_medicion") && !a.tiene("medicion"),
      lineas: [
        ["yo", "Si separamos troncales y secundarios, el sobrecoste es asumible. Quiero proponer al cliente medir 12 meses, con penalización si no cumplimos."],
        ["carmen", "¿Penalización? ..."],
        ["carmen", "Con estas cifras, de acuerdo. Te respaldo. Pero si sale mal, la cara la das tú."]
      ],
      efecto: (a) => { a.arg("medicion"); a.conf("carmen", +1); } },
    { id: "carmen_preguntar", etiqueta: "Preguntar por la reunión del jueves", cond: (a) => a.tienePista("p4") && !a.f("carmen_jueves"),
      lineas: [
        ["yo", "En la agenda de Tomás hay una reunión el jueves contigo y con Javier sobre el apartado 4.2."],
        ["carmen", "Se habló de muchas cosas. Ahora tu prioridad es el proyecto, no el pasado. ¿Entendido?"]
      ],
      efecto: (a) => { a.set("carmen_jueves", true); a.conf("carmen", -1); } }
  ],

  javier: [
    { id: "javier_hola", etiqueta: "Hablar del pliego y la oferta", cond: (a) => !a.f("javier_hablado"),
      lineas: (a) => a.f("leido_cuaderno")
        ? [
          ["javier", "¡Hombre, {nombre}! ¿Qué tal te tratan por aquí? Oye, ¿has encontrado algo... raro en la mesa de Tomás?"],
          ["yo", "Este cuaderno. \"4.2 distinto de la oferta\". ¿Me lo explicas?"],
          ["javier", "Vale, vale. Baja la voz."],
          ["javier", "La tabla resumen del pliego decía 99,95 %. El apartado 4.2 dice 99,99. Yo oferté con la tabla. Es ambiguo, ¿vale? Ambiguo."],
          ["javier", "Si lo hubiera ofertado a 99,99, habríamos perdido el concurso."]
        ]
        : [
          ["javier", "¡Hombre, {nombre}! ¿Qué tal te tratan por aquí? Oye, ¿has encontrado algo... raro en la mesa de Tomás?"],
          ["yo", "¿Raro? ¿Como qué?"],
          ["javier", "Nada, nada. Tomás era muy desordenado. La oferta está perfecta, ya verás. ¡Tengo una llamada!"],
          ["narrador", "Javier se va sin colgar el teléfono, que no estaba sonando."]
        ],
      efecto: (a) => {
        a.set("javier_hablado", true); a.pista("p5");
        if (a.f("leido_cuaderno")) a.arg("tabla"); else a.set("javier_evadio", true);
      } },
    { id: "javier_otra", etiqueta: "Enseñarle el cuaderno de Tomás", cond: (a) => a.f("javier_evadio") && a.f("leido_cuaderno") && !a.tiene("tabla"),
      lineas: [
        ["yo", "Mira este cuaderno, Javier. \"4.2 distinto de la oferta\"."],
        ["javier", "... Vale. La tabla resumen del pliego decía 99,95 %. Yo oferté con eso. Es ambiguo. Ambiguo, ¿eh?"]
      ],
      efecto: (a) => a.arg("tabla") }
  ],

  lucia: [
    { id: "lucia_hola", etiqueta: "Presentarte", cond: (a) => !a.f("lucia_vista"),
      lineas: [
        ["narrador", "Lucía cierra una ventana del ordenador al verte entrar. Te ha dado tiempo a leer \"Currículum_Lucía_2026.pdf\"."],
        ["lucia", "Hola. Tú eres la persona nueva. Los vanos están en la carpeta compartida."],
        ["yo", "Me gustaría que me contaras cómo ves el proyecto."],
        ["lucia", "¿Para qué? Tomás también quería saber cómo lo veía. Mucho. Luego no hacía nada."]
      ],
      efecto: (a) => { a.set("lucia_vista", true); } },
    { id: "lucia_convencer", etiqueta: "Hablar con ella sobre su futuro aquí (solo tendrás una oportunidad)", cond: (a) => a.f("lucia_vista") && !a.f("lucia_queda") && !a.f("lucia_intento"),
      lineas: [
        ["yo", "Lucía, sé que estás pensando en irte. Antes de que decidas, escúchame."],
        ["lucia", "Te escucho. Cinco minutos."]
      ],
      efecto: (a) => a.duelo("lucia") }
  ],

  rosario: [
    { id: "rosario_hola", etiqueta: "Pedir el permiso del emplazamiento", cond: (a) => !a.f("rosario_vista"),
      lineas: [
        ["rosario", "Así que tú eres quien sustituye a Tomás. Te lo digo claro: no voy a firmar."],
        ["rosario", "Los vecinos tienen miedo de la antena. Dicen que la radiación, que el colegio está al lado... Tomás prometió venir a explicarlo y nunca apareció."],
        ["rosario", "Yo tengo elecciones en mayo. Si firmo sin que el pueblo esté tranquilo, me como el marrón."]
      ],
      efecto: (a) => { a.set("rosario_vista", true); } },
    { id: "rosario_firma", etiqueta: "Volver a por la firma", cond: (a) => a.f("vecinos_ok") && !a.f("permiso"),
      lineas: [
        ["rosario", "Me han contado lo de la reunión del bar. Hacía años que no veía a Anselmo callado."],
        ["rosario", "Aquí tienes la firma."]
      ],
      efecto: (a) => a.set("permiso", true) }
  ],

  paco: [
    { id: "paco_hola", etiqueta: "Sentarte con Paco", cond: (a) => !a.f("paco_hablado"),
      lineas: [
        ["paco", "Mira quién ha venido hasta el pueblo. ¿Una caña?"],
        ["paco", "Tomás también venía. Era el único de la oficina que pisaba la sierra."]
      ],
      elecciones: [
        { texto: "\"¿Cómo vamos de plazos en la obra?\"",
          lineas: [["paco", "Los plazos son cosa de la oficina. Yo pongo torres. Salud."], ["narrador", "Paco se gira hacia el fútbol. La conversación ha terminado."]],
          efecto: (a) => { a.set("paco_hablado", true); a.set("paco_frio", true); a.conf("paco", -1); } },
        { texto: "\"¿Qué es lo que más te preocupa de subir a esas torres?\"",
          lineas: [
            ["paco", "...Eso no me lo había preguntado nadie de la oficina en veinte años."],
            ["paco", "El viento. Y la gente con prisa. Las prisas matan más que el viento."],
            ["paco", "Te voy a contar una cosa. Lucía se va. Tomás le prometió que llevaría el diseño radio y que le pagarían la certificación. Ni una cosa ni la otra."],
            ["paco", "Y el jueves antes de irse, Tomás salió del despacho de Carmen blanco como la pared. Hubo gritos. Javier estaba dentro."]
          ],
          efecto: (a) => { a.set("paco_hablado", true); a.set("sabe_lucia", true); a.arg("liderar"); a.pista("p3"); a.conf("paco", +1); } }
      ] },
    { id: "paco_recuperar", etiqueta: "Invitarle a la siguiente ronda y preguntarle por la seguridad", cond: (a) => a.f("paco_frio") && !a.f("sabe_lucia"),
      lineas: [
        ["yo", "El otro día empecé mal. Lo que de verdad quiero saber es qué te preocupa cuando subís a las torres."],
        ["paco", "Bueno... eso ya es otra cosa. El viento y las prisas, {nombre}. Las prisas matan más que el viento."],
        ["paco", "Ya que estamos: Lucía se va. Tomás le prometió el diseño radio y la certificación. Nada de nada."],
        ["paco", "Y el jueves antes de irse hubo gritos en el despacho de Carmen. Javier estaba dentro."]
      ],
      efecto: (a) => { a.set("sabe_lucia", true); a.arg("liderar"); a.pista("p3"); a.set("paco_frio", false); } },
    { id: "paco_reunion", etiqueta: "Pedirle ayuda con los vecinos", cond: (a) => a.f("rosario_vista") && a.f("sabe_lucia") && !a.f("reunion_convocada"),
      lineas: [
        ["paco", "¿Los vecinos? Déjamelo a mí. El próximo día que vengas los tengo aquí, en el bar."],
        ["paco", "Un consejo: dales la cara. Tomás prometió venir y no vino. Eso duele más que cualquier antena."],
        ["paco", "Y Mari Carmen tiene a su nieta en el colegio. Por ahí van a ir los tiros."]
      ],
      efecto: (a) => { a.set("reunion_convocada", true); a.arg("cara"); } },
    { id: "vecinos", etiqueta: "Reunión con los vecinos", cond: (a) => a.f("reunion_convocada") && !a.f("vecinos_hecho") && a.f("reunion_lista"),
      lineas: [
        ["narrador", "El bar está lleno. Huele a café y a desconfianza. Paco te hace un gesto con la cabeza: adelante."]
      ],
      efecto: (a) => a.duelo("vecinos") }
  ]
};

// ------------------------------------------------------------------ ARGUMENTOS (para los duelos)
Object.assign(ARGUMENTOS, {
  tabla:     { texto: "\"La tabla resumen del mismo pliego dice 99,95 %. Hay una ambigüedad, y es mejor resolverla hoy que en las pruebas.\"", fuente: "Javier" },
  troncales: { texto: "\"Los vanos 1 y 5 irán a 99,99 %: son los que dejan aislada la provincia si caen.\"", fuente: "Cuaderno de Tomás" },
  coste:     { texto: "\"Cumplir 99,99 % en los ocho vanos cuesta 55.000 € y dos meses más. Eso sí afectaría a la inauguración.\"", fuente: "Lucía" },
  medicion:  { texto: "\"Fijemos en el acta cómo se mide: 12 meses de registro y penalización si no se alcanza. La empresa lo respalda.\"", fuente: "Cuaderno de Tomás y Carmen" },
  formacion: { texto: "\"No es una promesa: Carmen ya ha firmado tu certificación. Aquí está la solicitud.\"", fuente: "Carmen" },
  liderar:   { texto: "\"Quiero que lideres el diseño radio del proyecto. Las decisiones técnicas, tuyas.\"", fuente: "Paco" },
  estudio:   { texto: "\"Lucía ha medido la exposición en el colegio y en la plaza: muy por debajo de los límites legales. Aquí tenéis el informe.\"", fuente: "Lucía" },
  cara:      { texto: "\"Tomás no vino y lo siento. Yo estoy aquí, y volveré cuando la antena esté puesta para medir delante de vosotros.\"", fuente: "Paco" },
  emergencias: { texto: "\"Esta red es para emergencias. Si hay un incendio en la sierra, los bomberos se coordinarán por ella.\"", fuente: "El pliego" }
});

// ------------------------------------------------------------------ DUELOS
const A1_DUELOS = {
  lucia: {
    titulo: "Conversación decisiva con Lucía", rival: "lucia", paciencia: 2, medidor: "Paciencia de Lucía",
    objeciones: [
      { texto: "Tomás también me prometió cosas. Muchas. Ninguna llegó.", correcta: "formacion",
        bien: "...¿Firmada de verdad? Vale. Eso es nuevo.", mal: "Eso es exactamente lo que decía Tomás." },
      { texto: "Aquí solo soy la que hace los cálculos que luego otros presentan.", correcta: "liderar",
        bien: "¿Las decisiones técnicas? ¿Mías? ...No me lo esperaba.", mal: "Ya. Lo de siempre." }
    ],
    flojas: [
      "\"Te puedo subir el sueldo.\"",
      "\"Piénsatelo con calma, no hay prisa.\"",
      "\"Este proyecto es una gran oportunidad.\""
    ],
    exito: [["lucia", "Está bien. Me quedo. Pero esta vez quiero ver que se cumple."], ["lucia", "Esta tarde te paso el coste de cumplir el 4.2 y el estudio de exposición para Valdehondo."]],
    fracaso: [["lucia", "Lo siento, {nombre}. No me has dado ningún motivo nuevo. Mañana firmo con la otra empresa."]],
    alGanar: (a) => { a.set("lucia_queda", true); a.conf("lucia", +2); },
    alPerder: (a) => { a.set("lucia_intento", true); a.set("lucia_se_va", true); },
    alFlojaEspecial: { "\"Te puedo subir el sueldo.\"": (a) => a.set("promesa_sueldo", true) }
  },
  vecinos: {
    titulo: "Reunión vecinal en el bar", rival: "vecina", paciencia: 2, medidor: "Paciencia del pueblo",
    objeciones: [
      { quien: "vecina", texto: "¿Y la radiación? ¡Mi nieta va a ese colegio, a doscientos metros de la antena!", correcta: "estudio",
        bien: "...¿Muy por debajo? ¿Y eso lo ha medido alguien de verdad? Déjame ver el papel.", mal: "Palabras. Todos decís lo mismo." },
      { quien: "vecino", texto: "El otro señor dijo que vendría a explicarlo. Y aquí no vino nadie.", correcta: "cara",
        bien: "Hombre... por lo menos tú has venido. Eso hay que reconocerlo.", mal: "¿Y por qué te vamos a creer a ti?" },
      { quien: "vecino", texto: "¿Y qué gana el pueblo con una antena más en el monte?", correcta: "emergencias",
        bien: "Lo del incendio del 2019... Si hubiera habido eso entonces... Vale.", mal: "O sea, que nada." }
    ],
    flojas: [
      "\"Os ponemos wifi gratis en todo el pueblo.\"",
      "\"Es una decisión de la Diputación, no nuestra.\"",
      "\"La ciencia es clara, no hay nada que discutir.\""
    ],
    exito: [["vecina", "Bueno. Si tú vuelves a medir delante de nosotros, por mí vale."], ["paco", "Buen trabajo. Mañana Rosario te firma, ya verás."]],
    fracaso: [["vecino", "Mira, ya está bien. Aquí no se pone esa antena."], ["paco", "Mal asunto, {nombre}. Esto va a costar arreglarlo."]],
    alGanar: (a) => { a.set("vecinos_hecho", true); a.set("vecinos_ok", true); },
    alPerder: (a) => { a.set("vecinos_hecho", true); },
    alFlojaEspecial: { "\"Os ponemos wifi gratis en todo el pueblo.\"": (a) => a.set("promesa_wifi", true) }
  },
  andres: {
    titulo: "Reunión de arranque con la Diputación", rival: "andres", paciencia: 3, medidor: "Paciencia de Andrés",
    objeciones: [
      { texto: "El pliego es clarísimo: 99,99 % en cada vano. Es lo que firmasteis.", correcta: "tabla",
        bien: "Hum. La tabla resumen... Tienes razón, eso es ambiguo. Sigamos.", mal: "Eso no responde a lo que te he dicho." },
      { texto: "Si rebajo algo, el diputado me crucifica. Esta red es su proyecto estrella.", correcta: "troncales",
        bien: "Los troncales a 99,99... Eso se lo puedo vender.", mal: "Con eso no voy a ningún sitio." },
      { texto: "¿Y por qué no los ocho vanos a 99,99 %? No es mi problema que ofertarais corto.", correcta: "coste",
        bien: "¿Dos meses más? No, no. El diputado quiere inaugurar antes del verano.", mal: "No me convences." },
      { texto: "Muy bonito. ¿Y quién me garantiza que luego lo cumplís?", correcta: "medicion",
        bien: "¿Penalización por escrito? Vale. Eso me cubre.", mal: "Garantías, {nombre}. Necesito garantías." }
    ],
    flojas: [
      "\"Todo el mundo oferta así.\"",
      "\"Eso lo decidió el comercial, no yo.\"",
      "\"Ya lo veremos más adelante.\""
    ],
    exito: [["andres", "Bien. Lo recogemos en el acta: troncales a 99,99 %, el resto a 99,95 %, medición de 12 meses."], ["andres", "Es la primera reunión de arranque en años en la que alguien viene con los deberes hechos."]],
    fracaso: [["andres", "Mira, no hay más que hablar: 99,99 % en todos los vanos, como dice el pliego."], ["carmen", "(en voz baja) Esto nos va a costar caro."]],
    alGanar: (a, fallos) => { a.set("acta", "buena"); if (fallos) a.set("andres_desconfia", true); },
    alPerder: (a) => { a.set("acta", "impuesta"); }
  }
};

// ------------------------------------------------------------------ PISTAS Y DEDUCCIONES
Object.assign(PISTAS, {
  p1: { titulo: "Página arrancada", texto: "En el cuaderno de Tomás falta la página que sigue a \"4.2 ≠ oferta\"." },
  p2: { titulo: "Borrador sin enviar", texto: "Tomás iba a avisar a Andrés de un problema en el apartado 4.2. Nunca lo envió." },
  p3: { titulo: "Gritos el jueves", texto: "Según Paco, Tomás salió alterado del despacho de Carmen. Javier estaba dentro." },
  p4: { titulo: "Reunión del jueves", texto: "En la agenda de Tomás: jueves, 17:00, \"Carmen + Javier: 4.2\"." },
  p5: { titulo: "Javier, nervioso", texto: "Javier te preguntó si habías encontrado \"algo raro\" en la mesa de Tomás." }
});

DEDUCCIONES.push(
  { id: "d1", pistas: ["p1", "p2"], pregunta: "¿Qué quería hacer Tomás?",
    opciones: [
      { texto: "Tomás quería avisar al cliente del problema.", correcta: true },
      { texto: "Tomás quería renegociar con el cliente a espaldas de la empresa.", correcta: false }
    ] },
  { id: "d2", pistas: ["p3", "p4"], pregunta: "¿Qué pasó el jueves?",
    opciones: [
      { texto: "Hubo una reunión sobre el apartado 4.2 que acabó mal.", correcta: true },
      { texto: "Tomás tuvo un problema personal con Carmen.", correcta: false }
    ] },
  { id: "d3", pistas: ["p2", "p5"], pregunta: "¿Por qué está nervioso Javier?",
    opciones: [
      { texto: "Javier teme que salga a la luz cómo se hizo la oferta.", correcta: true },
      { texto: "Javier echa de menos a Tomás y no sabe expresarlo.", correcta: false }
    ] }
);

// ------------------------------------------------------------------ OBJETIVOS (las tres pruebas)
const A1_OBJETIVOS = [
  { id: "acta", titulo: "El acta de constitución", pasos: [
      { texto: "Entender qué exige el pliego", hecho: (a) => a.f("leido_pliego") },
      { texto: "Reunir argumentos para la reunión de arranque", hecho: (a) => ["tabla", "troncales", "coste", "medicion"].filter((x) => a.tiene(x)).length >= 4,
        detalle: (a) => `${["tabla", "troncales", "coste", "medicion"].filter((x) => a.tiene(x)).length} de 4 argumentos` }
    ] },
  { id: "lucia", titulo: "Que Lucía se quede", pasos: [
      { texto: "Averiguar por qué quiere irse", hecho: (a) => a.f("sabe_lucia") },
      { texto: "Tener algo real que ofrecerle", hecho: (a) => a.tiene("formacion") && a.tiene("liderar") },
      { texto: "Convencerla", hecho: (a) => a.f("lucia_queda"), fallo: (a) => a.f("lucia_se_va") }
    ] },
  { id: "permiso", titulo: "El emplazamiento de Valdehondo", pasos: [
      { texto: "Hablar con la alcaldesa", hecho: (a) => a.f("rosario_vista") },
      { texto: "Conseguir una reunión con los vecinos", hecho: (a) => a.f("reunion_convocada") },
      { texto: "Convencer a los vecinos", hecho: (a) => a.f("vecinos_ok"), fallo: (a) => a.f("vecinos_hecho") && !a.f("vecinos_ok") },
      { texto: "Conseguir la firma de Rosario", hecho: (a) => a.f("permiso") }
    ] }
];

// ------------------------------------------------------------------ INTRO Y CIERRE
const A1_INTRO = [
  ["narrador", "Lunes, 9:00. Primer día en Enlaza Telecom."],
  ["carmen", "{nombre}, ¿verdad? Te doy la bienvenida. Siéntate donde quieras... bueno, en realidad no: siéntate en la mesa de Tomás."],
  ["carmen", "Tomás llevaba el proyecto de la Diputación de Sierra Alta: una red troncal de radioenlaces para emergencias. Nueve emplazamientos, ocho vanos, inauguración a mediados de junio."],
  ["carmen", "Se fue el viernes. Ahora es tuyo. La reunión de arranque con el cliente es dentro de tres semanas."],
  ["carmen", "Para ese día quiero el acta lista, el equipo completo y el emplazamiento de Valdehondo asegurado."],
  ["narrador", "Cada franja de tu agenda da para una reunión. Los papeles de la mesa de Tomás puedes mirarlos cuando quieras."],
  ["narrador", "Tres semanas. Nueve huecos en la agenda. No dará tiempo a todo."]
];

function A1_cierre(a) {
  const l = [];
  if (a.f("acta") === "buena") l.push("El acta se firma con un criterio claro y realista. Andrés confía en ti.");
  else l.push("El acta impone 99,99 % en los ocho vanos: el proyecto arranca con un agujero de 55.000 €.");
  if (a.f("lucia_queda")) l.push("Lucía se queda y llevará el diseño radio.");
  else l.push("Lucía se ha ido. En el acto 2 tendrás que buscar quién haga su trabajo.");
  if (a.f("permiso")) l.push(a.f("promesa_wifi") ? "Tienes el permiso de Valdehondo... y una promesa de wifi gratis que nadie ha presupuestado." : "Tienes el permiso de Valdehondo y la confianza del pueblo.");
  else l.push("Valdehondo sigue sin firmar: el vano 5 está en el aire.");
  if (a.f("promesa_sueldo")) l.push("Le prometiste a Lucía un aumento que no puedes dar. Volverá a salir.");
  return l;
}

const A1_LECCIONES = [
  { area: "Integración: el acta de constitución", texto: "El acta fija qué se entrega y cómo se mide. Un requisito ambiguo se aclara al principio, con datos y por escrito." },
  { area: "Recursos: el equipo", texto: "Retener a una persona clave no se consigue con promesas vagas, sino con hechos: formación aprobada y responsabilidad real." },
  { area: "Interesados: el pueblo", texto: "Los interesados que no firman nada también pueden parar un proyecto. Escuchar y dar la cara vale tanto como un buen informe." },
  { area: "Planificación: dependencias", texto: "Las tres pruebas no eran independientes: convencer a Lucía desbloqueaba el coste y el estudio. Ese era el camino crítico." }
];

// ------------------------------------------------------------------ AL PASAR DE FRANJA
// Cosas que ocurren solas con el paso del tiempo. Devuelve avisos para el jugador.
function A1_alAvanzar(a) {
  const avisos = [];
  if (a.f("lucia_queda") && !a.f("coste")) {
    a.set("coste", true); a.arg("coste"); a.set("estudio", true); a.arg("estudio");
    avisos.push("Lucía te ha enviado el coste de cumplir el 4.2 y el estudio de exposición para Valdehondo.");
  }
  if (a.f("vecinos_ok") && !a.f("permiso")) {
    a.set("permiso", true);
    avisos.push("Rosario ha firmado el permiso del emplazamiento de Valdehondo.");
  }
  if (a.f("reunion_convocada") && !a.f("reunion_lista")) {
    a.set("reunion_lista", true);
    avisos.push("Paco ha convocado a los vecinos en el bar El Repetidor para la próxima noche que vayas.");
  }
  return avisos;
}

// ------------------------------------------------------------------ REGISTRO DEL ACTO
ACTOS.push({
  numero: 1, titulo: "La herencia", semanaInicio: 1, semanas: 3,
  resumen: "Heredas el proyecto de Tomás. Tres semanas para tener el acta, el equipo y el emplazamiento.",
  lugares: A1_LUGARES, objetos: A1_OBJETOS, temas: A1_TEMAS, duelos: A1_DUELOS, objetivos: A1_OBJETIVOS,
  intro: A1_INTRO, lecciones: A1_LECCIONES, cierre: A1_cierre, alAvanzar: A1_alAvanzar,
  lugarInicial: "oficina", alEmpezar: (a) => a.arg("emergencias"),
  final: { titulo: "Viernes, semana 3 · Reunión de arranque", escenario: "reunion", lugar: "Sede de la Diputación",
    lineas: [
      ["narrador", "Sala de juntas de la Diputación. Andrés Molina abre una carpeta gruesa. Carmen se sienta a tu lado."],
      ["andres", "Bien, {nombre}. Antes de firmar el acta de constitución, tengo algunas dudas."]
    ], duelo: "andres" },
  logros: (a) => [
    ["El acta de constitución", a.f("acta") === "buena"],
    ["Que Lucía se quede", !!a.f("lucia_queda")],
    ["El emplazamiento de Valdehondo", !!a.f("permiso")]
  ],
  diagrama: "acto1",
  // Valores por defecto si se empieza la partida en un acto posterior.
  preset: (a) => { a.set("acta", "buena"); a.set("lucia_queda", true); a.set("permiso", true);
    ["emergencias", "troncales", "tabla", "coste", "medicion", "estudio", "liderar", "formacion", "cara"].forEach((x) => a.arg(x, true));
    ["p1", "p2", "p3", "p4", "p5"].forEach((x) => a.pista(x, true)); }
});
