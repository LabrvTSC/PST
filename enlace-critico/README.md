# Enlace crítico

Aventura gráfica educativa sobre la ejecución de proyectos de telecomunicación. El jugador hereda, a tres semanas de la reunión de arranque, el proyecto de una red troncal de radioenlaces para las emergencias de una diputación provincial ficticia. A lo largo de cuatro actos tiene que negociar requisitos, retener a su equipo, comprar, subcontratar, gestionar riesgos en obra, decidir qué hace ante una irregularidad y, al final, sostener la red durante un incendio forestal.

Está pensado para la asignatura **Proyectos de Sistemas de Telecomunicación** (4.º curso del Grado en Ingeniería de Tecnologías de Telecomunicación, Universidad de Sevilla).

**Versión:** 0.7.0 (prototipo jugable de los cuatro actos)

## Jugar

- **En línea:** https://labrvtsc.github.io/PST/enlace-critico/ (cuando GitHub Pages esté activado).
- **Sin conexión:** descarga el repositorio (botón "Code" → "Download ZIP"), descomprímelo y abre `enlace-critico/index.html` en cualquier navegador moderno. No necesita instalación, servidor ni internet.

Una partida completa dura entre 60 y 90 minutos. Desde la portada se puede empezar en cualquier acto; el juego aplica entonces unas decisiones previas razonables.

## Qué se aprende

| Acto | Situación | Contenidos de gestión de proyectos |
|---|---|---|
| 1. La herencia (semanas 1–3) | Requisito ambiguo de disponibilidad (99,95 % frente a 99,99 %), una ingeniera a punto de irse y un pueblo que no quiere la antena | Requisitos y alcance, acta de constitución, partes interesadas, equipo |
| 2. La tripulación (semanas 5–6) | Retraso del proveedor de antenas, subcontrata barata frente a segura, un diputado que quiere adelantar la inauguración | Compras y contratos, seguridad laboral, camino crítico, control de cambios |
| 3. La sierra (semanas 10–11) | Pinos en la zona de Fresnel, viento en la obra, alineación de antenas, comisiones irregulares | Riesgos, calidad, seguridad, ética profesional |
| 4. Fuego (semana 15) | Incendio forestal con la red en pruebas | Planes de contingencia, comunicación en crisis, cierre y lecciones aprendidas |

Las decisiones se arrastran: las antenas compradas en el acto 2, la torre y la alineación del acto 3 deciden, en decibelios, si el vano 5 aguanta el incendio del acto 4.

## Mecánicas

- **Agenda:** cada semana tiene tres franjas (mañana, tarde y después del trabajo). Cada reunión gasta una franja; mirar objetos es gratis.
- **Conversaciones y argumentos:** hablar con los personajes y examinar documentos da argumentos y pistas que se guardan en el cuaderno.
- **Duelos de argumentos:** en las reuniones clave, cada objeción se responde con el argumento adecuado (inspirado en los duelos de insultos de *The Secret of Monkey Island*).
- **Tablero de deducciones:** se combinan pistas para descubrir por qué se fue el anterior responsable (inspirado en *Sherlock Holmes: Crimes & Punishments*).
- **Minijuego de alineación:** se apunta una antena real de 15 GHz con un medidor de nivel recibido en dBm, con su diagrama de radiación y sus lóbulos laterales.
- **Cuatro finales** según si la red aguantó, si alguien corrió peligro y si hubo honestidad con bomberos y prensa.

Los datos técnicos (balance de enlace, lluvia, zona de Fresnel) están calculados con las recomendaciones del UIT-R y explicados en [`docs/datos-tecnicos.md`](docs/datos-tecnicos.md).

## Privacidad

El juego **no guarda ni envía ningún dato**. No usa cookies, almacenamiento local, analítica ni conexiones externas. Al final de cada acto se puede descargar, si se quiere, un CSV con el registro de la propia partida, que se genera en el navegador y no sale del equipo.

## Publicar con GitHub Pages

El juego vive en la carpeta `enlace-critico/` del repositorio `PST`.

1. En el repositorio: **Settings → Pages → Build and deployment**, elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`. Guarda.
2. En uno o dos minutos el juego estará en https://labrvtsc.github.io/PST/enlace-critico/.

El archivo `.nojekyll` de la raíz evita que GitHub procese los archivos con Jekyll.

## Estructura

```
index.html          Página del juego
estilos.css         Estilos
comun.js            Personajes, registros comunes y DATOS técnicos
acto1.js … acto4.js Guion de cada acto (lugares, objetos, temas, duelos, finales)
escenarios.js       Escenarios en SVG (respaldo) y personajes ilustrados
escenas3d.js        Escenarios 3D en tiempo real (Three.js)
lib/                Three.js (MIT)
motor.js            Motor: agenda, diálogos, duelos, cuaderno, minijuego, cierres
docs/               Documentación (datos técnicos y diseño)
herramientas/       calculos.py: cálculos de radioenlaces que generan docs/datos-tecnicos.md
pruebas/            Pruebas automáticas (coherencia de números y partidas completas)
```

Para cambiar la historia basta con editar los archivos `actoN.js`: son datos con una estructura sencilla, sin dependencias. Cada acto se registra con `ACTOS.push({...})`.

## Pruebas

```bash
pip install -r herramientas/requirements.txt playwright
python3 herramientas/calculos.py      # regenera docs/datos-tecnicos.md
python3 pruebas/coherencia.py         # números del juego = números calculados
python3 -m playwright install chromium
python3 pruebas/completo.py           # partida óptima de los cuatro actos
python3 pruebas/completo.py acto4     # empezar directamente en el acto 4
python3 pruebas/vago.py               # partida sin hacer nada
```

Más detalles en [`pruebas/README.md`](pruebas/README.md).

## Estado y limitaciones

- Prototipo: los escenarios son 3D low poly en tiempo real (Three.js) y los personajes, ilustraciones SVG provisionales.
- Los actos 2 a 4 son más cortos que el 1.
- La red, los lugares, las personas y las empresas son ficticios. Los costes y plazos son supuestos narrativos verosímiles.

## Trabajos relacionados

Borrero, E. (2022). *El juego de rol en la gestión de proyectos* (Trabajo Fin de Grado). Universidad de Sevilla. Este juego es un diseño nuevo e independiente; el TFG se cita como antecedente.

## Autoría y cita

Irene Fondón García, Departamento de Teoría de la Señal y Comunicaciones, Escuela Técnica Superior de Ingeniería, Universidad de Sevilla. Desarrollado con ayuda de Claude (Anthropic).

Para citarlo, usa los datos de `CITATION.cff` de esta carpeta.

## Componentes de terceros

- Three.js r159 (MIT), en `lib/three.min.js`; licencia en `lib/THREE-LICENSE.txt`.

## Licencia

Pendiente de decidir. Mientras no haya un archivo `LICENSE`, se aplican todos los derechos reservados: se puede ver y jugar, pero no reutilizar ni modificar sin permiso.
