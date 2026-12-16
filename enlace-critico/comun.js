// =====================================================================
// ENLACE CRÍTICO · DATOS COMUNES A TODOS LOS ACTOS
// Cada acto (acto1.js ... acto4.js) añade sus argumentos, pistas y
// deducciones a estos registros y se registra con ACTOS.push({...}).
// =====================================================================

const ACTOS = [];
const ARGUMENTOS = {};
const PISTAS = {};
const DEDUCCIONES = [];
const FRANJAS = ["Mañana", "Tarde", "Después del trabajo"];

// ---------------------------------------------------------------------
// DATOS TÉCNICOS (red ficticia de la Diputación de Sierra Alta)
// Salen de herramientas/calculos.py (ITU-R P.837, P.838-3, P.530-17,
// P.676, P.526). Explicación completa en docs/datos-tecnicos.md.
// Si cambias algo aquí, cámbialo también allí y en los diálogos.
// ---------------------------------------------------------------------
const DATOS = {
  umbral: -70,            // dBm, umbral del receptor (BER 1e-6), supuesto
  tolerancia: 2,          // dB, criterio de aceptación de la alineación
  v5: {                   // vano 5: Pico Rayo – Valdehondo, 20 km, 15 GHz, polarización vertical
    prx: { mixto: -40.7, pequenas: -52.8 },   // nivel nominal recibido (antenas de 1,2 m o de 0,6 m)
    haz: { mixto: 1.17, pequenas: 2.33 },     // anchura de haz a -3 dB, grados
    ldif: { torre: 0, riesgo: 1.0 },          // pérdida por difracción en la loma de los pinos, dB
    az: 47.3, el: -1.1,                       // apuntamiento calculado desde Pico Rayo, grados
    lluvia9999: 20.3, lluvia9995: 10.6        // atenuación por lluvia superada el 0,01 % y el 0,05 % del año, dB
  },
  fuego: { torre: 8, riesgo: 25 },            // pérdida extra en el vano 5 durante el incendio, dB (supuesto narrativo)
  margenSeguro: 6,                            // dB que pedimos por encima del umbral durante el incendio
  conectorHumedo: 3                           // dB que pierde un conector con humedad no detectado (supuesto narrativo)
};
const fmt = (x, d = 1) => x.toFixed(d).replace(".", ",").replace("-", "−");
// Nivel nominal del vano 5 según las decisiones tomadas
function nominalV5(a) {
  return DATOS.v5.prx[a.f("antenas") === "mixto" ? "mixto" : "pequenas"] - DATOS.v5.ldif[a.f("fresnel") === "torre" ? "torre" : "riesgo"];
}

// Si Lucía se fue en el acto 1, su papel lo hace un ingeniero externo.
const sinLucia = (a) => a && a.f && a.f("lucia_se_va");

const PERSONAJES = {
  narrador: { nombre: "", rol: "", color: "#4a5568" },
  yo:       { nombre: "{nombre}", rol: "Responsable de proyecto", color: "#e0673f" },
  carmen:   { nombre: "Carmen Vidal",  rol: "Directora de operaciones", color: "#7b5ea7" },
  javier:   { nombre: "Javier Ortega", rol: "Comercial", color: "#c9773b" },
  lucia:    { nombre: (a) => sinLucia(a) ? "Sergio Martín" : "Lucía Prieto",
              rol: (a) => sinLucia(a) ? "Ingeniero de radio externo" : "Ingeniera de radio",
              color: "#3a6fb0" },
  paco:     { nombre: "Paco Fuentes",  rol: "Encargado de obra", color: "#8a6d3b" },
  rosario:  { nombre: "Rosario Gil",   rol: "Alcaldesa de Valdehondo", color: "#2f855a" },
  andres:   { nombre: "Andrés Molina", rol: "Ingeniero de la Diputación", color: "#2f7d6d" },
  vecina:   { nombre: "Mari Carmen",   rol: "Vecina de Valdehondo", color: "#b7791f" },
  vecino:   { nombre: "Anselmo",       rol: "Vecino de Valdehondo", color: "#718096" },
  marta:    { nombre: "Marta Gil",     rol: "Proveedora, Telemicro Suministros", color: "#b04a5a" },
  diputado: { nombre: "Ramiro Cano",   rol: "Diputado provincial de Emergencias", color: "#2c5282" },
  bruno:    { nombre: "Bruno Ferrer",    rol: "Gerente de Alturas Express", color: "#9c4221" },
  tomas:    { nombre: "Tomás Lara",    rol: "Tu antecesor", color: "#4a5568" },
  elena:    { nombre: "Elena Ruiz",    rol: "Jefa de extinción de incendios", color: "#c53030" }
};
