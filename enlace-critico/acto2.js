// =====================================================================
// ENLACE CRÍTICO · ACTO 2 "LA TRIPULACIÓN" (semanas 5 y 6)
// Proveedor de antenas, elección de subcontrata y comité con el diputado.
// =====================================================================

Object.assign(ARGUMENTOS, {
  clausula:  { texto: "\"Cláusula 9 del contrato: penalización del 0,5 % del pedido por cada semana de retraso. La vamos a aplicar.\"", fuente: "Contrato de suministro" },
  margen12:  { texto: "\"Con antenas de 0,6 m el vano 5 se queda con 17,2 dB de margen y el 99,99 % exige aguantar 20,3 dB de lluvia. En los troncales no es aceptable.\"", fuente: "{lucia}" },
  mixto:     { texto: "\"El resto del pedido sigue contigo. Solo compramos fuera las antenas de los dos vanos troncales.\"", fuente: "Carmen" },
  prl:       { texto: "\"No contratamos a nadie sin un plan de trabajos en altura acreditado. Eso no se negocia.\"", fuente: "Paco" },
  camino:    { texto: "\"Las antenas de los troncales son el camino crítico. Propongo inaugurar en mayo los vanos listos y el resto en junio, sin riesgo para nadie.\"", fuente: "{lucia}" },
  cambios:   { texto: "\"Cualquier cambio de plazo o de alcance pasa por control de cambios: coste, riesgo y seguridad, por escrito y firmado.\"", fuente: "Carmen" },
  seguimiento: { texto: "\"Os enviaremos cada semana un informe con avance, coste y riesgos. Sin sorpresas.\"", fuente: "Carmen" }
});

Object.assign(PISTAS, {
  p6: { titulo: "Firma en la oferta de Radiomontes", texto: "La oferta del proveedor alternativo, Radiomontes, la firma su nuevo director técnico: Tomás Lara." },
  p7: { titulo: "Javier y Alturas Express", texto: "Javier insiste en contratar Alturas Express, de un amigo suyo, aunque no tenga plan de seguridad serio." },
  p10: { titulo: "Bruno sabe demasiado", texto: "Bruno Ferrer conoce al euro la oferta de Montajes Sierra: 52.000 €. Esa cifra solo estaba en la oficina." }
});

DEDUCCIONES.push(
  { id: "d4", pistas: ["p6", "p7"], pregunta: "¿Qué relación hay entre la marcha de Tomás y Javier?",
    opciones: [
      { texto: "Tomás conocía los tejemanejes comerciales de Javier y por eso estorbaba.", correcta: true },
      { texto: "Tomás se fue a la competencia por dinero y Javier le guarda rencor.", correcta: false }
    ] },
  { id: "d6", pistas: ["p7", "p10"], pregunta: "¿Cómo sabe Bruno lo que oferta su competencia?",
    opciones: [
      { texto: "Alguien de Enlaza le pasa información, y todo apunta a Javier.", correcta: true },
      { texto: "Es casualidad: en el sector todo el mundo cobra parecido.", correcta: false }
    ] }
);

const A2_LUGARES = {
  oficina: { nombre: "Oficina de Enlaza Telecom", escenario: "oficina", franjas: [0, 1], personajes: ["carmen", "javier"], descripcion: "Carmen, Javier y los papeles del proyecto." },
  sala:    { nombre: "Sala técnica", escenario: "sala", franjas: [0, 1], personajes: ["lucia"], descripcion: (a) => sinLucia(a) ? "Sergio, el ingeniero externo." : "Donde trabaja Lucía." },
  almacen: { nombre: "Almacén de Telemicro", escenario: "almacen", franjas: [0, 1], personajes: ["marta"], descripcion: "El proveedor de las antenas." },
  diputacion: { nombre: "Sede de la Diputación", escenario: "reunion", franjas: [0, 1], personajes: ["andres"], descripcion: "Andrés Molina, el cliente." },
  bar:     { nombre: "Bar El Repetidor", escenario: "bar", franjas: [2], personajes: ["paco", "bruno"], descripcion: "Paco, después de la obra. Y alguien que pregunta por ti." }
};

const A2_OBJETOS = [
  { id: "ofertas", etiqueta: "Ofertas de montaje", icono: "📑", x: 13, y: 56,
    lineas: [
      ["narrador", "Dos ofertas para montar las torres y las antenas:"],
      ["narrador", "Alturas Express: 38.000 €, tres semanas. El apartado de seguridad ocupa media página."],
      ["narrador", "Montajes Sierra: 52.000 €, cuatro semanas. Adjunta plan de trabajos en altura y formación de cada operario."]
    ],
    efecto: (a) => a.set("ofertas", true) },
  { id: "catalogo", etiqueta: "Proveedores homologados", icono: "📇", x: 32, y: 56,
    lineas: [
      ["narrador", "En la lista de proveedores homologados aparece Radiomontes: antenas de 1,2 m en tres semanas, un 30 % más caras."],
      ["narrador", "Su oferta la firma el nuevo director técnico de Radiomontes: Tomás Lara."],
      ["yo", "Tomás. Así que es ahí donde ha ido a parar."]
    ],
    efecto: (a) => { a.set("alternativa", true); a.pista("p6"); } },
  { id: "cronograma", etiqueta: "Cronograma del proyecto", icono: "📊", x: 32, y: 43,
    lineas: (a) => [
      ["narrador", "El cronograma de Tomás, en semanas desde el arranque. Torres y soportes: semanas 6 a 9. Montar las antenas de un vano: una semana. Alinear: una semana. Pruebas de aceptación de la red: cuatro semanas."],
      ["narrador", "Con las antenas de 1,2 m de Telemicro (pedido en la semana 5 y 10 semanas de plazo), el vano 5 no entra en pruebas hasta la semana 17 y no se acepta antes de la 21: finales de junio, después de la fecha del contrato."],
      ["narrador", "Con Radiomontes (3 semanas), llegan en la semana 8, se montan en la 9, se alinean en la 10 o la 11 y las pruebas acaban en la semana 15."],
      ["yo", "El 14 de mayo cae en la semana 15. Inaugurar ese día solo es posible recortando las pruebas."]
    ],
    efecto: (a) => a.set("cronograma_visto", true) },
  { id: "contrato", etiqueta: "Contrato con Telemicro", icono: "📄", x: 13, y: 43,
    lineas: [["narrador", "Cláusula 9: \"El proveedor abonará una penalización del 0,5 % del importe del pedido por cada semana de retraso en la entrega\"."]],
    efecto: (a) => a.arg("clausula") }
];

const A2_TEMAS = {
  carmen: [
    { id: "c2_hola", etiqueta: "¿Cómo ves el proyecto?", cond: (a) => !a.f("c2_hola"),
      lineas: (a) => [
        ["carmen", a.f("acta") === "buena" ? "El acta firmada como es debido. Buen arranque." : "Arrancamos con el acta en contra. Habrá que apretar el presupuesto."],
        ["carmen", "Ahora toca la tripulación: el proveedor de antenas y la subcontrata de montaje. Y el comité de seguimiento con el diputado, al final de la semana que viene."]
      ],
      efecto: (a) => a.set("c2_hola", true) },
    { id: "c2_mixto", etiqueta: "Proponer una compra mixta de antenas", cond: (a) => a.f("alternativa") && a.f("marta_vista") && !a.tiene("mixto"),
      lineas: [
        ["yo", "Radiomontes nos sirve antenas de 1,2 m en tres semanas. Propongo comprarles solo las de los troncales y mantener el resto con Telemicro."],
        ["carmen", "¿A la empresa de Tomás? ...Los negocios son negocios. Aprobado, siempre que el resto del pedido siga con Telemicro."]
      ],
      efecto: (a) => a.arg("mixto") },
    { id: "c2_subcontrata", etiqueta: "Decidir la subcontrata de montaje", cond: (a) => a.f("ofertas") && !a.f("subcontrata"),
      lineas: (a) => [["carmen", a.tiene("prl") ? "Paco ya me ha contado lo de Alturas Express. Tú decides, pero piensa en quién sube a esas torres." : "La diferencia son 14.000 €. Javier dice que Alturas Express es de fiar. Tú decides."]],
      elecciones: [
        { texto: "Montajes Sierra: más cara, pero con plan de trabajos en altura acreditado.",
          lineas: (a) => [["carmen", a.tiene("prl") ? "De acuerdo. La seguridad no se regatea." : "14.000 € más... Está bien, pero que se note en la calidad."]],
          efecto: (a) => { a.set("subcontrata", "segura"); if (!a.tiene("prl")) a.conf("carmen", -1); } },
        { texto: "Alturas Express: más barata y más rápida.",
          lineas: [["carmen", "Bien visto. Ese margen nos viene de lujo."], ["narrador", "Javier sonríe desde su mesa."]],
          efecto: (a) => { a.set("subcontrata", "barata"); a.conf("carmen", +1); } }
      ] },
    { id: "c2_comite", etiqueta: "Preparar el comité de seguimiento", cond: (a) => a.f("presion_diputado") && !a.tiene("cambios"),
      lineas: [
        ["carmen", "El diputado va a pedir adelantar la inauguración. Viene de campaña."],
        ["carmen", "Dos cosas: ningún cambio de plazo sin pasar por control de cambios, por escrito. Y ofrécele un informe semanal: a los políticos les calman los papeles."]
      ],
      efecto: (a) => { a.arg("cambios"); a.arg("seguimiento"); } }
  ],
  javier: [
    { id: "j2_hola", etiqueta: "Hablar de la subcontrata", cond: (a) => !a.f("j2_hola"),
      lineas: [
        ["javier", "¡{nombre}! Te tengo la subcontrata ideal: Alturas Express. Bruno, el gerente, es amigo mío. Precio imbatible."],
        ["yo", "¿Y su plan de seguridad?"],
        ["javier", "Papeleo. Llevan años subiendo torres. Ah, y otra cosa: el diputado quiere inaugurar el 14 de mayo, antes de las elecciones de finales de mayo. Un mes antes de lo previsto. Ya te llamará."]
      ],
      efecto: (a) => { a.set("j2_hola", true); a.set("presion_diputado", true); a.pista("p7"); } }
  ],
  lucia: [
    { id: "l2_sueldo", etiqueta: "Hablar del aumento que le prometiste", cond: (a) => a.f("promesa_sueldo") && !a.f("l2_sueldo") && !sinLucia(a),
      lineas: [
        ["lucia", "Por cierto, {nombre}: ¿y el aumento? Recursos Humanos no sabe nada."],
        ["yo", "...No estaba en mi mano. Me precipité."],
        ["lucia", "Ya. Lo de siempre."]
      ],
      efecto: (a) => { a.set("l2_sueldo", true); a.conf("lucia", -2); } },
    { id: "l2_margen", etiqueta: "Pedir el impacto de usar antenas de 0,6 m", cond: (a) => a.f("marta_vista") && !a.tiene("margen12"),
      lineas: (a) => [
        ["lucia", "A 15 GHz, la antena de 1,2 m da 42,9 dBi y la de 0,6 m, 36,9. La mitad de diámetro son 6 dB menos en cada extremo: 12 dB menos de margen."],
        ["lucia", "En el vano 5 el margen bajaría de 29,3 a 17,2 dB. Para el 99,95 % basta con aguantar 10,6 dB de lluvia, pero para el 99,99 % hacen falta 20,3."],
        a.f("acta") === "buena"
          ? ["lucia", "Los secundarios ya iban con 0,6 m y el acta les pide el 99,95 %: ahí no cambia nada. En los troncales no llegamos."]
          : ["lucia", "Y con el acta que nos impusieron, los secundarios también tienen que llegar al 99,99 %: con 0,6 m tampoco llegan. Por eso el agujero de 55.000 €."]
      ],
      efecto: (a) => a.arg("margen12") },
    { id: "l2_camino", etiqueta: "Revisar el cronograma y el camino crítico", cond: (a) => a.f("presion_diputado") && !a.tiene("camino"),
      lineas: (a) => [
        ["lucia", "El camino crítico pasa por las antenas de los troncales y el montaje del vano 5. Lo demás tiene holgura."],
        ["lucia", "Adelantar todo un mes es imposible sin jugarnos la seguridad. Pero en mayo podríamos inaugurar los vanos que ya estén listos."],
        ...(sinLucia(a) ? [["narrador", "Sergio factura cada hora de consultoría. El presupuesto lo nota."]] : [])
      ],
      efecto: (a) => a.arg("camino") }
  ],
  marta: [
    { id: "m2_hola", etiqueta: "Preguntar por las antenas", cond: (a) => !a.f("marta_vista"),
      lineas: [
        ["marta", "Te iba a llamar. Las antenas de 1,2 m pasan de 4 a 10 semanas. El fabricante va retrasado."],
        ["marta", "Las de 0,6 m las tengo aquí. Te las mando mañana y todos contentos."]
      ],
      efecto: (a) => a.set("marta_vista", true) },
    { id: "m2_duelo", etiqueta: "Negociar el pedido de antenas", cond: (a) => a.f("marta_vista") && !a.f("antenas"),
      lineas: [["marta", "Las de 1,2 m pasan de 4 a 10 semanas: el fabricante va retrasado. Las de 0,6 m te las mando mañana."], ["yo", "Marta, tenemos que hablar del pedido en serio."], ["marta", "Tú dirás."]],
      efecto: (a) => a.duelo("marta") }
  ],
  andres: [
    { id: "a2_hola", etiqueta: "Ponerle al día del proyecto", cond: (a) => !a.f("a2_hola"),
      lineas: (a) => a.f("andres_desconfia")
        ? [["andres", "{nombre}. En la reunión de arranque dudaste más de la cuenta. El diputado me pregunta si sois de fiar y no sé qué contestarle."],
           ["yo", "Entonces no le contestes con opiniones: te mandaré cada semana avance, coste y riesgos. Si algo va mal, lo sabrás por mí antes que por nadie."],
           ["andres", "...Vale. Eso es lo que necesitaba oír. Demuéstramelo."]]
        : [["andres", "Bien por ahora. El diputado está nervioso, pero el acta nos protege a los dos."],
           ["andres", "Un consejo: lo que tengas que decirle, dímelo antes a mí."]],
      efecto: (a) => { a.set("a2_hola", true); if (a.f("andres_desconfia")) { a.set("andres_desconfia", false); a.arg("seguimiento"); } a.conf("andres", +1); } },
    { id: "a2_paso", etiqueta: "Preguntar por el acceso a la obra de Valdehondo", cond: (a) => !a.f("permiso_paso"),
      lineas: [
        ["yo", "Para subir la grúa a Valdehondo hay que pasar por la pista forestal. ¿Hace falta algún permiso?"],
        ["andres", "Claro: es monte público. Autorización de paso de vehículos pesados. Tarda dos o tres semanas."],
        ["andres", "Si me lo pides hoy por escrito, lo tramito yo. Si se os olvida, la grúa se queda abajo."]
      ],
      efecto: (a) => { a.set("permiso_paso", true); } }
  ],
  bruno: [
    { id: "b2_hola", etiqueta: "Hablar con el hombre que pregunta por ti", cond: (a) => !a.f("b2_hola"),
      lineas: [
        ["narrador", "Un hombre con chaqueta cara te hace sitio en la barra."],
        ["bruno", "Bruno Ferrer, de Alturas Express. Javier me ha hablado muy bien de ti."],
        ["bruno", "Mira, sé que Montajes Sierra os ha pedido 52.000 €. Nosotros lo hacemos por 38.000 y en una semana menos."],
        ["bruno", "El viernes hay una cena en el Asador del Puerto, invito yo. Así nos conocemos sin prisas."]
      ],
      elecciones: [
        { texto: "\"Gracias, pero no. Las ofertas se valoran en la oficina, por escrito.\"",
          lineas: [["bruno", "Como quieras. Aquí todo el mundo cena con todo el mundo, ya lo aprenderás."], ["yo", "(pensando) ¿Cómo sabe la cifra exacta de Montajes Sierra?"]],
          efecto: (a) => { a.set("b2_hola", true); a.pista("p10"); a.conf("paco", +1); } },
        { texto: "\"Una cena no le hace daño a nadie. Allí estaré.\"",
          lineas: [["narrador", "El viernes cenáis los tres: Bruno, Javier y tú. Bruno paga una cuenta de cuatrocientos euros."], ["paco", "(al día siguiente) Te vieron en el Asador con Bruno, {nombre}. En un pueblo todo se sabe."]],
          efecto: (a) => { a.set("b2_hola", true); a.set("cena_bruno", true); a.pista("p10"); a.conf("paco", -1); } }
      ] }
  ],
  paco: [
    { id: "p2_sub", etiqueta: "Preguntarle por las subcontratas", cond: (a) => !a.tiene("prl"),
      lineas: [
        ["paco", "¿Alturas Express? El año pasado se les cayó un chaval de una torre en Jaén. Sin línea de vida. Tuvo suerte."],
        ["paco", "Montajes Sierra son caros, pero en veinte años no he visto a uno de los suyos sin arnés."],
        ["paco", "Si quieres mi opinión: no se contrata a nadie sin un plan de trabajos en altura de verdad."]
      ],
      efecto: (a) => { a.arg("prl"); a.conf("paco", +1); } },
    { id: "p2_wifi", etiqueta: "Preguntar qué se dice en el pueblo", cond: (a) => !a.f("p2_pueblo"),
      lineas: (a) => a.f("promesa_wifi")
        ? [["paco", "En el pueblo preguntan por el wifi gratis que prometiste. Rosario ya lo ha anunciado en el pleno."], ["yo", "...Eso no está en ningún presupuesto."], ["paco", "Pues ya sabes lo que es una promesa en un pueblo."]]
        : [["paco", "En el pueblo están tranquilos. Mari Carmen hasta pregunta cuándo vienes a medir."]],
      efecto: (a) => { a.set("p2_pueblo", true); if (a.f("promesa_wifi")) a.set("wifi_reclamado", true); } }
  ]
};

const A2_DUELOS = {
  marta: {
    titulo: "Negociación con Telemicro", rival: "marta", paciencia: 2, medidor: "Paciencia de Marta",
    objeciones: [
      { texto: "El retraso no es culpa mía, es del fabricante. Yo no puedo hacer milagros.", correcta: "clausula",
        bien: "...Vale, vale. La cláusula la firmamos. No hace falta ponerse así.", mal: "Pues ya me dirás qué hacemos." },
      { texto: "Las de 0,6 m funcionan igual. Las monta media España.", correcta: "margen12",
        bien: "Doce decibelios... Bueno, para los troncales igual no.", mal: "Te lo digo yo, que llevo veinte años en esto." },
      { texto: "Si compras fuera, pierdes mi descuento en todo el pedido.", correcta: "mixto",
        bien: "Si el resto se queda conmigo... Trato hecho.", mal: "Entonces o todo o nada." }
    ],
    flojas: ["\"Bueno, mándame las de 0,6 m y ya veremos.\"", "\"Esperaremos lo que haga falta.\"", "\"Voy a hablar con mi jefa.\""],
    exito: [["marta", "Trato: antenas de 0,6 m para los secundarios, y tú compras las de los troncales a quien quieras. Con la penalización me callo."]],
    fracaso: [["marta", "Lo siento, {nombre}. Te mando las de 0,6 m para todos los vanos. Es lo que hay."]],
    alGanar: (a) => a.set("antenas", "mixto"),
    alPerder: (a) => a.set("antenas", "pequenas")
  },
  diputado: {
    titulo: "Comité de seguimiento con la Diputación", rival: "diputado", paciencia: 2, medidor: "Paciencia del diputado",
    objeciones: (a) => {
      const l = [
        { texto: "Quiero inaugurar el 14 de mayo. Un mes antes. ¿Algún problema?", correcta: "camino",
          bien: "¿Inaugurar en mayo lo que esté listo? ...Me vale para la foto.", mal: "Excusas técnicas. No me interesan." },
        { texto: "Pues que trabajen fines de semana. Sin coste extra, claro.", correcta: "cambios",
          bien: "Por escrito... Está bien, Andrés lo revisará.", mal: "Eso es problema vuestro." }
      ];
      l.push(a.f("promesa_wifi")
        ? { texto: "Y lo del wifi gratis en Valdehondo, ¿cuándo? La alcaldesa ya lo ha anunciado.", correcta: "cambios",
            bien: "Presupuesto aparte, por control de cambios. Bien, se estudiará.", mal: "¿Prometisteis algo que no podéis cumplir?" }
        : { texto: "¿Y quién me asegura que no os vais a retrasar? El presidente me pregunta cada semana.", correcta: "seguimiento",
            bien: "Un informe semanal... Eso le gustará al presidente.", mal: "Palabras, palabras." });
      if (a.f("andres_desconfia")) l.push({ quien: "andres", texto: "Y yo quiero saber cada semana cómo va el riesgo del vano 5.", correcta: "seguimiento",
        bien: "Así sí. Gracias.", mal: "Lo mismo de siempre." });
      return l;
    },
    flojas: ["\"Haremos lo que podamos.\"", "\"Eso habría que hablarlo con mi empresa.\"", "\"Seguro que llegamos, no se preocupe.\""],
    exito: [["diputado", "Bien. Inauguración parcial en mayo y el resto en junio. Quiero ese informe cada lunes en mi mesa."], ["andres", "(en voz baja) Primera vez que le veo aceptar un \"no\"."]],
    fracaso: [["diputado", "Se acabó la discusión: 14 de mayo. Apañaos como podáis."], ["carmen", "(en voz baja) Esto va a obligar a correr en la obra."]],
    alGanar: (a) => a.set("plazo", "realista"),
    alPerder: (a) => a.set("plazo", "adelantado")
  }
};

const A2_OBJETIVOS = [
  { id: "antenas", titulo: "Las antenas", pasos: [
      { texto: "Saber qué pasa con el pedido", hecho: (a) => a.f("marta_vista") },
      { texto: "Encontrar una alternativa", hecho: (a) => a.tiene("mixto") },
      { texto: "Cerrar un buen acuerdo con Telemicro", hecho: (a) => a.f("antenas") === "mixto", fallo: (a) => a.f("antenas") === "pequenas" }
    ] },
  { id: "subcontrata", titulo: "La subcontrata de montaje", pasos: [
      { texto: "Revisar las ofertas", hecho: (a) => a.f("ofertas") },
      { texto: "Informarte sobre su seguridad", hecho: (a) => a.tiene("prl") },
      { texto: "Elegir subcontrata", hecho: (a) => !!a.f("subcontrata") },
      { texto: "Tramitar el acceso de la grúa a Valdehondo", hecho: (a) => a.f("permiso_paso") }
    ] },
  { id: "comite", titulo: "El comité con el diputado", pasos: [
      { texto: "Saber qué quiere el diputado", hecho: (a) => a.f("presion_diputado") },
      { texto: "Preparar argumentos", hecho: (a) => ["camino", "cambios", "seguimiento"].filter((x) => a.tiene(x)).length >= 3,
        detalle: (a) => `${["camino", "cambios", "seguimiento"].filter((x) => a.tiene(x)).length} de 3` }
    ] }
];

const A2_INTRO = (a) => [
  ["narrador", "Semana 5. La obra está a punto de empezar."],
  ["carmen", a.f("acta") === "buena" ? "{nombre}, el acta está firmada y Andrés habla bien de ti. Ahora viene lo difícil." : "{nombre}, con el acta que nos impusieron vamos justos de dinero. Cada euro cuenta."],
  ...(sinLucia(a) ? [["carmen", "Como Lucía se fue, he contratado a Sergio, un ingeniero externo. Es bueno, pero cobra por horas."]] : []),
  ["carmen", "Y una mala noticia: Telemicro avisa de que las antenas de 1,2 m se retrasan seis semanas. Habla con Marta, la proveedora."],
  ["carmen", "Esta semana y la que viene: cerrar las antenas, elegir subcontrata y preparar el comité de seguimiento con el diputado. Y no pierdas de vista a Andrés: es nuestro cliente."],
  ["narrador", "Dos semanas. Seis huecos en la agenda."]
];

function A2_cierre(a) {
  const l = [];
  l.push(a.f("antenas") === "mixto" ? "Antenas de 1,2 m en los troncales y de 0,6 m en el resto: buen equilibrio entre plazo y margen." : "Antenas de 0,6 m en todos los vanos: llegaste a tiempo, pero sin margen frente a la lluvia.");
  if (a.f("subcontrata") === "segura") l.push("Montajes Sierra subirá a las torres con un plan de seguridad serio.");
  else if (a.f("subcontrata") === "barata") l.push("Alturas Express montará las torres. Ahorro de 14.000 €... y un plan de seguridad de media página.");
  else l.push("No llegaste a elegir subcontrata: Carmen eligió la más barata por ti.");
  l.push(a.f("plazo") === "realista" ? "Inauguración parcial en mayo y completa en junio, por control de cambios." : "El diputado impone el 14 de mayo. La obra tendrá que correr.");
  l.push(a.f("permiso_paso") ? "Andrés tramita la autorización de paso por la pista forestal: la grúa podrá subir a Valdehondo." : "Nadie ha pedido la autorización de paso por la pista forestal de Valdehondo.");
  if (a.f("cena_bruno")) l.push("Cenaste con Bruno Ferrer mientras decidías la subcontrata. En el pueblo ya se comenta.");
  if (a.f("wifi_reclamado")) l.push("El wifi gratis de Valdehondo sigue sin presupuesto. El pueblo empieza a impacientarse.");
  return l;
}

const A2_LECCIONES = [
  { area: "Adquisiciones: contratos", texto: "Las cláusulas del contrato son tu mejor argumento ante un proveedor. Y comprar a varios proveedores reparte el riesgo." },
  { area: "Recursos: subcontratación", texto: "El precio no es el único criterio: la seguridad y la capacidad de un subcontratista también son requisitos." },
  { area: "Integración: control de cambios", texto: "Un cambio de plazo o de alcance se evalúa (coste, riesgo, seguridad) y se aprueba por escrito, también si lo pide alguien poderoso." },
  { area: "Ética: conflictos de interés", texto: "Aceptar invitaciones de quien aspira a un contrato compromete tu independencia, aunque no cambie tu decisión. Las ofertas se valoran por escrito." },
  { area: "Interesados: comunicación", texto: "A un interesado con mucho poder se le gestiona con información periódica y alternativas, no con promesas." }
];

ACTOS.push({
  numero: 2, titulo: "La tripulación", semanaInicio: 5, semanas: 2,
  resumen: "Cerrar las antenas, elegir subcontrata y sobrevivir al comité con el diputado.",
  lugares: A2_LUGARES, objetos: A2_OBJETOS, temas: A2_TEMAS, duelos: A2_DUELOS, objetivos: A2_OBJETIVOS,
  intro: A2_INTRO, lecciones: A2_LECCIONES, cierre: A2_cierre, lugarInicial: "oficina",
  alEmpezar: (a) => a.set("marta_vista", true),
  alAvanzar: () => [],
  final: { titulo: "Viernes, semana 6 · Comité de seguimiento", escenario: "reunion", lugar: "Sede de la Diputación",
    lineas: (a) => [
      ...(a.f("subcontrata") ? [] : [["narrador", "No llegaste a decidir la subcontrata. Carmen ha firmado con Alturas Express: la más barata."]]),
      ["narrador", "El diputado Ramiro Cano entra con dos asesores y un fotógrafo. Andrés le sigue con cara de pocos amigos."],
      ["diputado", "Vamos al grano, {nombre}. Esta red es la joya de la legislatura."]
    ],
    duelo: "diputado" },
  logros: (a) => [
    ["Antenas adecuadas en los troncales", a.f("antenas") === "mixto"],
    ["Subcontrata con plan de seguridad", a.f("subcontrata") === "segura"],
    ["Plazo realista pactado", a.f("plazo") === "realista"],
    ["Acceso a la obra tramitado a tiempo", !!a.f("permiso_paso")]
  ],
  // Si el acto termina sin elegir subcontrata, se elige la barata.
  alTerminar: (a) => { if (!a.f("subcontrata")) a.set("subcontrata", "barata"); if (!a.f("antenas")) a.set("antenas", "pequenas"); },
  preset: (a) => { a.set("antenas", "mixto"); a.set("subcontrata", "segura"); a.set("plazo", "realista"); a.set("permiso_paso", true);
    ["clausula", "margen12", "mixto", "prl", "camino", "cambios", "seguimiento"].forEach((x) => a.arg(x, true));
    ["p6", "p7"].forEach((x) => a.pista(x, true)); }
});
