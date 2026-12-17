# Cambios





## 0.7.5 · Cuaderno visible entero en móvil

- Corregido: en pantallas bajas la caja del cuaderno crecía más que la pantalla y lo de abajo (argumentos, pistas, personas, deducciones) quedaba fuera sin poder verse. Ahora la caja cabe siempre y su contenido se desplaza con el dedo.
- Cabecera y pestañas del cuaderno más compactas en móvil para dejar más sitio al contenido.
- Al elegir dos pistas, la pregunta de la deducción se desplaza a la vista.
- El mismo arreglo de altura en el resumen de final de acto, la ventana de ayuda y el minijuego de alineación.
- Probada una partida completa en 667×310.

## 0.7.4 · Orientación del jugador

- Guía inicial: la primera vez que llegas a un lugar, siete avisos cortos señalan los documentos, las personas, la agenda, los objetivos, el botón de ayuda, el cuaderno y el mapa. Se puede saltar.
- Botón 💡 "¿Qué hago?" en la barra superior: dice qué paso falta y da una pista suave; si la pides, otra más concreta. Permite pasar de un objetivo a otro.
- Explicación la primera vez que se abre el tablero de pistas y antes del primer duelo.
- Barra superior legible: "Acta 0/2 · Lucía 0/3 · Valdehondo 0/4" en lugar de números sueltos; los objetivos cumplidos se ven en verde.
- Nada de esto se guarda: la guía vuelve a salir si se recarga la página.
- Las pruebas automáticas abren el juego con "?singuia" para saltarse la guía.

## 0.7.3 · Pantalla completa

- Botón ⛶ en la barra superior del juego (y en la portada y en el aviso de girar el móvil) para entrar y salir de pantalla completa. En Android intenta además fijar la orientación horizontal.
- En el iPhone, donde Safari no permite pantalla completa en páginas web, el botón explica cómo añadir el juego a la pantalla de inicio.
- El juego se puede instalar como aplicación web (manifest, iconos y etiquetas para iPhone): abierto desde el icono se ve sin barras del navegador. No usa service worker ni guarda datos.

## 0.7.2 · Interfaz adaptada a móvil

- Los documentos de cada lugar se colocan en una columna ordenada a la izquierda: ya no se pisan entre sí ni con los personajes.
- En pantallas pequeñas (móvil en horizontal) el mapa pasa a una fila de tarjetas que se desliza con el dedo.
- Cuaderno más grande, con pestañas que saltan de línea y tablero de pistas y fichas de personas que se reparten según el ancho.
- Opciones de diálogo, duelos y pantalla final aprovechan más la pantalla y se pueden desplazar.
- Botones con al menos 40 px de alto en pantallas táctiles.
- Probado en 740×340 y 640×300.

## 0.7.1 · 17 de diciembre

- Móvil: en vertical aparece el aviso "Gira el móvil"; en horizontal el juego se ve completo. Botón "Pantalla completa" en la portada (Android y ordenadores). La portada se puede desplazar si no cabe.

## 0.7.0 · 17 de diciembre

Escenarios en 3D en tiempo real.

- Los diez escenarios (oficina, sala técnica, bar, almacén, Diputación, centro de control, Valdehondo, obra en Pico Rayo, incendio y mapa) son ahora escenas 3D low poly hechas con Three.js r159 (licencia MIT, incluida en `lib/`). Funcionan sin conexión.
- Animación suave e independiente de los fotogramas por segundo: nubes lentas, pinos mecidos, polvo en la luz, pantallas y alarmas, bandera al viento, llamas, humo y brasas en el incendio, pulsos de datos por los vanos en el mapa. Cámara casi fija con un leve movimiento.
- Si un ordenador no admite WebGL o falla una escena, el juego vuelve al dibujo SVG y lo avisa.
- Los archivos llevan el número de versión en `index.html`, para que el navegador no use copias antiguas tras una actualización.
- Las pruebas de partida se ejecutan sin 3D (`--disable-3d-apis`) para ir rápidas.

## 0.6.0 · 17 de diciembre

Animación y aspecto visual.

- Preparado para renders 3D: el motor usa imágenes de `arte/` cuando existen (con expresiones y fotograma de boca abierta mientras el personaje habla) y el SVG provisional si no. Guía y lista de planos en `docs/arte-3d.md`.

- Personajes ilustrados (originales, en SVG) en lugar de círculos con iniciales: cada uno con su pelo, ropa y complementos. Parpadean, respiran y mueven la boca mientras hablan.
- Texto de los diálogos letra a letra; un clic lo completa.
- Escenarios con vida: nubes, pinos que se mecen, pantallas y alarmas que parpadean, enlaces de radio animados, llamas, humo y brasas en el incendio.
- Transiciones suaves entre escenas y entrada animada de personajes, objetos y tarjetas del mapa.
- Respeta la opción del sistema "reducir movimiento".

## 0.5.0 · 17 de diciembre

Actos 2 a 4 más ricos, con decisiones que se arrastran.

- Acto 2: cronograma con semanas reales (por qué el 14 de mayo obliga a recortar pruebas), Andrés en la Diputación (recuperar su confianza y tramitar el acceso de la grúa) y Bruno Ferrer en el bar (una invitación a cenar, la pista p10 y la deducción d6).
- Acto 3: protocolo de pruebas de aceptación, plan de seguridad de la obra, la plaza de Valdehondo con la medición pública de exposición (Real Decreto 1066/2001) y consecuencias de no haber pedido el permiso de paso.
- Acto 4: Rosario ofrece el generador municipal si cumpliste la promesa de medir; parte de situación para el centro de coordinación (veraz o "todo en verde"); un conector defectuoso resta 3 dB si se recortaron las pruebas sin protocolo.
- Nueva prueba `pruebas/nuevos.py` para el contenido añadido.

## 0.4.0 · 16 de diciembre

- Objetivos de disponibilidad más realistas: el pliego pide 99,99 % por vano y la oferta se hizo con 99,95 % (antes, 99,999 % frente a 99,99 %). Red recalculada para esas cifras.

Revisión completa de los números para que todo sea coherente entre sí y con la física.

- Diseño de red completo y calculado (`herramientas/calculos.py`): nueve emplazamientos, ocho vanos en árbol, troncales a 15 GHz con antenas de 1,2 m y secundarios a 23 GHz con antenas de 0,6 m. Lluvia según UIT-R P.837, P.838-3 y P.530-17.
- Acto 2: Lucía explica el impacto de las antenas de 0,6 m con el balance real del vano 5 (de 29,3 a 17,2 dB de margen frente a 20,3 dB de lluvia para el 99,99 %).
- Acto 3: zona de Fresnel calculada (r1 = 6,0 m; 45 % libre con k = 4/3, 10 % con k = 2/3; elevar 6 m la torre deja el 68 % aun con los pinos crecidos). Nuevo dibujo del perfil del vano 5.
- Minijuego: diagrama de radiación real de la antena (haz de 1,17° con 1,2 m y 2,33° con 0,6 m, lóbulos laterales a −24,6 dB), nivel nominal según las decisiones y criterio de aceptación de ±2 dB.
- Acto 4: el margen del vano 5 durante el incendio se calcula en dB a partir de las antenas, la torre y la alineación. El plan B pasa a ser el enlace satélite de respaldo (en una red en árbol no hay ruta alternativa por radio).
- Calendario coherente: la semana 1 empieza el 1 de febrero, el diputado quiere inaugurar el 14 de mayo, antes de las elecciones municipales de finales de mayo, y el contrato prevé mediados de junio. La cabecera muestra el mes.
- Acto 4 con sus propias franjas (martes tarde, martes noche, miércoles madrugada), baterías de Valdehondo con autonomía coherente y rueda de prensa el miércoles a las 9:00.
- Nueva prueba `pruebas/coherencia.py`: comprueba que los números del juego coinciden con los calculados.
- Preparado para GitHub: README, CITATION.cff, documentación y pruebas portables.

## 0.3.0 · 15 de diciembre

Primer prototipo con los cuatro actos y el epílogo.

## 0.2.0

Acto 1 como aventura narrativa: agenda, duelos de argumentos y tablero de deducciones.

## 0.1.0

Primer prototipo de decisiones encadenadas (descartado).
