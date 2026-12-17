"use strict";
// Orientación del jugador: nombres cortos de los objetivos (barra superior),
// pistas graduales del botón "¿Qué hago?" (primero vaga, luego concreta)
// y textos de la guía inicial y de las explicaciones de primera vez.
//
// Clave de AYUDAS: "<número de acto>.<id del objetivo>.<índice del paso>".
// Cada entrada es [pista vaga, pista concreta]; cualquiera puede ser una función (a) => texto.

const OBJ_CORTOS = {
  acta: "Acta", lucia: "Lucía", permiso: "Valdehondo",
  antenas: "Antenas", subcontrata: "Subcontrata", comite: "Comité",
  fresnel: "Vano 5", alinear: "Alineación", pueblo: "Pueblo", tomas: "Tomás",
  red: "Red", bomberos: "Bomberos", seguridad: "Seguridad"
};

// Construye una pista concreta con lo que aún falta de una lista de argumentos.
function faltan(a, lista) {
  const f = lista.filter(([id]) => !a.tiene(id)).map(([, t]) => "• " + t);
  return f.length ? f.join("<br>") : "Ya lo tienes todo: revisa el cuaderno.";
}

const AYUDAS = {
  // ------------------------------------------------------------ Acto 1
  "1.acta.0": ["Empieza por los papeles que Tomás dejó en su mesa.",
    "En la oficina, mira el documento \"Pliego técnico\". Mirar documentos no gasta tiempo."],
  "1.acta.1": ["Para la reunión de arranque necesitas cuatro argumentos. Salen de los papeles de Tomás y de hablar con tu equipo.",
    (a) => faltan(a, [
      ["troncales", "Lee el \"Cuaderno de Tomás\" en la oficina."],
      ["tabla", "Habla con Javier del pliego y la oferta (mejor después de leer el cuaderno de Tomás)."],
      ["coste", "Lucía calculará el coste de cumplir el pliego si consigues que se quede."],
      ["medicion", "Cuando tengas el coste, pide a Carmen respaldo para el compromiso con el cliente."]
    ])],
  "1.lucia.0": ["Alguien que conoce bien a Lucía sabe por qué quiere irse. No está en la oficina.",
    "Por la noche, ve al bar El Repetidor y siéntate con Paco."],
  "1.lucia.1": ["Lucía no quiere promesas: quiere cosas reales.",
    (a) => faltan(a, [
      ["formacion", "En la oficina, pide a Carmen formación para Lucía."],
      ["liderar", "Por la noche, habla con Paco en el bar El Repetidor."]
    ])],
  "1.lucia.2": ["Ya tienes algo que ofrecerle. Ve a hablar con ella.",
    "En la sala técnica, habla con Lucía. En la conversación, usa la formación y la responsabilidad que puedes darle."],
  "1.permiso.0": ["El emplazamiento depende del pueblo de Valdehondo.",
    "Ve al Ayuntamiento de Valdehondo y pide el permiso a Rosario."],
  "1.permiso.1": ["Rosario no firmará sin los vecinos. ¿Quién conoce a todo el pueblo?",
    (a) => a.f("sabe_lucia") ? "Por la noche, en el bar El Repetidor, pide a Paco ayuda con los vecinos."
      : "Por la noche, ve al bar El Repetidor y siéntate primero con Paco. Después podrás pedirle ayuda con los vecinos."],
  "1.permiso.2": ["Los vecinos tienen miedo a las antenas. Prepara respuestas con datos.",
    "Vuelve por la noche al bar El Repetidor para la reunión con los vecinos. Te ayudará el estudio de exposición que hace Lucía si se queda."],
  "1.permiso.3": ["Con los vecinos de tu parte, falta lo formal.",
    "Vuelve al Ayuntamiento de Valdehondo a por la firma de Rosario."],

  // ------------------------------------------------------------ Acto 2
  "2.antenas.0": ["Hay un problema con el pedido de antenas. Pregunta al proveedor.",
    "Ve al Almacén de Telemicro y pregunta a Marta por las antenas."],
  "2.antenas.1": ["Quizá no haga falta que todas las antenas sean iguales, ni del mismo proveedor.",
    (a) => !a.f("alternativa") ? "En la oficina, mira el documento \"Proveedores homologados\"."
      : !a.f("marta_vista") ? "Antes, pregunta a Marta por las antenas en el Almacén de Telemicro."
      : "En la oficina, propón a Carmen una compra mixta de antenas."],
  "2.antenas.2": ["Con la alternativa clara, toca negociar.",
    "Vuelve al Almacén de Telemicro y negocia con Marta. La compra mixta es tu mejor argumento."],
  "2.subcontrata.0": ["Antes de elegir subcontrata, compara lo que ofrecen.",
    "En la oficina, mira el documento \"Ofertas de montaje\"."],
  "2.subcontrata.1": ["El precio no lo es todo. Pregunta a quien trabaja en la obra.",
    "Por la noche, en el bar El Repetidor, pregunta a Paco por las subcontratas."],
  "2.subcontrata.2": ["Con las ofertas y la opinión de la obra, ya puedes decidir.",
    "En la oficina, decide la subcontrata de montaje con Carmen."],
  "2.subcontrata.3": ["La grúa tiene que pasar por un camino que no es vuestro.",
    "En la Sede de la Diputación, pregunta a Andrés por el acceso a la obra de Valdehondo."],
  "2.comite.0": ["Alguien en la oficina sabe qué le preocupa al diputado.",
    "En la oficina, habla con Javier de la subcontrata."],
  "2.comite.1": ["Para el comité necesitas tres argumentos: el plan, los cambios y cómo se va a seguir el proyecto.",
    (a) => faltan(a, [
      ["camino", "En la sala técnica, revisa el cronograma y el camino crítico."],
      ["cambios", "En la oficina, prepara con Carmen el comité de seguimiento."],
      ["seguimiento", "En la oficina, prepara con Carmen el comité de seguimiento."]
    ])],

  // ------------------------------------------------------------ Acto 3
  "3.fresnel.0": ["Algo se interpone en el vano 5. Pregunta a quien hizo el diseño radio.",
    "En la obra de Pico Rayo, revisa con Lucía el perfil del vano 5."],
  "3.alinear.0": ["Subir a una torre no se improvisa: hay que planificarlo.",
    "En la obra de Pico Rayo, planifica con Paco la alineación de las antenas."],
  "3.alinear.1": ["La seguridad primero. Si hace falta, espera.",
    "Con viento fuerte, decide esperar. Cuesta tiempo, pero nadie se juega el cuello."],
  "3.alinear.2": ["Cuando amaine, toca apuntar las antenas con cuidado.",
    "Cuando te avisen de que el viento ha amainado, ve a la obra y alinea las antenas con Paco. Barre despacio y no te quedes con un pico pequeño: puede ser un lóbulo lateral."],
  "3.pueblo.0": ["En el acto 1 prometiste algo a los vecinos.",
    "Ve a la Plaza de Valdehondo y habla con Rosario para medir la exposición delante de los vecinos."],
  "3.tomas.0": ["Tomás no se fía de cualquiera. Necesitas que alguien te avale o llegar con buenas deducciones.",
    "En la obra, pregunta a Paco por Tomás para que te avale, o haz deducciones en el tablero del cuaderno. Después, ve por la noche al bar y habla con Tomás."],
  "3.tomas.1": ["Lo que te contó Tomás tiene que dejar rastro en papeles de la empresa.",
    "En la oficina, mira las \"Facturas de subcontratas\"."],

  // ------------------------------------------------------------ Acto 4
  "4.red.0": ["Antes de actuar, entérate de qué está pasando.",
    "En el centro de control, pregunta a Lucía cómo está la red."],
  "4.red.1": ["Valdehondo se ha quedado sin luz y la torre aguanta con baterías.",
    (a) => (a.f("escolta") ? "Ya tienes la escolta: en el puesto de mando avanzado, organiza con Paco el generador."
      : "En el puesto de mando avanzado, pide a Elena escolta y luego organiza con Paco el generador.")
      + (a.f("medicion_publica") ? " Rosario, en el gabinete de crisis, también puede ayudarte." : "")],
  "4.red.2": ["Si el vano 5 cae, ¿por dónde iría el tráfico?",
    "En el centro de control, prepara con Lucía un plan B por si cae el vano 5."],
  "4.bomberos.0": ["Los bomberos necesitan saber con qué pueden contar de verdad.",
    "En el puesto de mando avanzado, ofrece la red a Elena y dile la verdad sobre sus límites."],
  "4.seguridad.0": ["Ningún equipo vale más que una persona.",
    "Para llevar el generador, espera a tener la escolta de los bomberos. No mandes a nadie solo hacia el fuego."]
};

// Guía de la primera vez: se señala cada elemento con un texto corto.
const GUIA_PASOS = [
  ["#capa .objetos", "Documentos", "Son los papeles de este lugar. Míralos cuando quieras: no gastan tiempo."],
  ["#capa .persona", "Personas", "Hablar con alguien ocupa una franja de tu agenda, así que elige bien. La etiqueta roja dice cuántos temas nuevos tiene."],
  ["#agenda", "Tu agenda", "Cada cuadradito es una franja de tiempo. El que brilla es el momento actual. Cuando se acaben, llega la reunión final del acto."],
  ["#cab-objetivos", "Objetivos", "Lo que tienes que conseguir en este acto y cuántos pasos llevas de cada cosa."],
  ["#btn-ayuda", "¿Qué hago?", "Si no sabes cómo seguir, pulsa aquí. Te da una pista suave y, si la pides, otra más concreta."],
  ["#btn-cuaderno", "Cuaderno", "Guarda objetivos, argumentos, pistas y personas. Le sale un punto cuando hay algo nuevo."],
  ["#btn-volver", "Mapa", "Desde aquí vuelves al mapa para ir a otro sitio."]
];

const EXPLICACIONES = {
  tablero: ["El tablero de pistas",
    "Aquí se reúnen las pistas que vas encontrando.<br><br>Si crees que dos pistas están relacionadas, <b>pulsa las dos</b>. Si tienen relación, te preguntará qué conclusión sacas y la anotarás como deducción.<br><br>Piensa bien antes de responder: cada deducción se anota una sola vez, y las acertadas te abrirán puertas más adelante."],
  duelo: ["Un duelo de argumentos",
    "Vas a enfrentarte a una serie de objeciones. A cada una se responde con un argumento.<br><br>Solo aparecen los argumentos que has reunido, mezclados con alguna respuesta floja. Cada fallo gasta un punto del marcador de arriba. Si se acaba, pierdes el duelo.<br><br>Si te faltan argumentos, la próxima vez prepara mejor la reunión: habla con más gente y revisa el cuaderno."]
};
