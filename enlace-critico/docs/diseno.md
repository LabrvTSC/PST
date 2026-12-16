# Diseño del juego

## Premisa

El jugador entra el lunes en Enlaza Telecom y hereda el proyecto de Tomás Lara, que se ha ido de golpe: una red troncal de radioenlaces para las emergencias de la Diputación de Sierra Alta (nueve emplazamientos, ocho vanos). La reunión de arranque es en tres semanas. Detrás del proyecto hay una oferta presentada con un requisito equivocado y un comercial que cobra de las subcontratas que coloca.

## Personajes

| Personaje | Papel |
|---|---|
| Carmen Vidal | Directora de operaciones, jefa del jugador |
| Javier Ortega | Comercial que hizo la oferta |
| Lucía Prieto | Ingeniera de radio; si se va en el acto 1, la sustituye Sergio Martín (externo, cobra por horas) |
| Paco Fuentes | Encargado de obra |
| Andrés Molina | Ingeniero de la Diputación (cliente) |
| Ramiro Cano | Diputado provincial de Emergencias |
| Rosario Gil | Alcaldesa de Valdehondo |
| Marta Gil | Proveedora de antenas (Telemicro) |
| Tomás Lara | Antecesor del jugador, ahora en Radiomontes |
| Elena Ruiz | Jefa de extinción de incendios |
| Bruno Ferrer | Gerente de Alturas Express, amigo de Javier |

## Cómo se encadenan las decisiones

| Decisión | Acto | Consecuencia posterior |
|---|---|---|
| Acta con troncales a 99,99 % y medición de 12 meses | 1 | Si se impone el 99,99 % en todo, el proyecto arranca con un agujero de 55.000 € |
| Retener a Lucía con argumentos (no con promesas) | 1 | Si se va, la sustituye un externo; si se le prometió un aumento, lo reclama |
| Prometer wifi gratis al pueblo | 1 | Se reclama en el acto 2 y aparece en el epílogo |
| Compra mixta de antenas (1,2 m en troncales) | 2 | +12 dB de margen en el vano 5 |
| Subcontrata barata sin plan de seguridad | 2 | Si además se sube con viento, hay un herido (acto 3) y riesgo en el acto 4 |
| Plazo realista frente al adelantado | 2 | Presión del diputado en el acto 3; con el adelantado, las pruebas de aceptación se recortan a una semana |
| Pedir a Andrés la autorización de paso | 2 | Sin ella, la grúa se queda una semana abajo en el acto 3 |
| Rechazar la cena de Bruno | 2 | Pista sobre la filtración de ofertas (deducción d6); aceptarla daña la confianza de Paco |
| Protocolo de pruebas de aceptación | 3 | Con plazo adelantado y sin protocolo, un conector defectuoso resta 3 dB en el incendio |
| Volver a medir delante del pueblo | 3 | En el acto 4, Rosario lleva el generador municipal a la torre sin pasar por la pista |
| Elevar la torre de Valdehondo | 3 | Fresnel despejado y 17 dB menos de pérdida durante el incendio |
| Alineación dentro de ±2 dB | 3 | Margen en el acto 4 |
| Destapar las comisiones | 3 | Argumento clave en la rueda de prensa |
| Generador (con escolta o del ayuntamiento), verdad a bomberos y centro de coordinación, plan B | 4 | Los tres criterios del final |

## Finales

Se valoran tres cosas: que la red aguantara el incendio (margen del vano 5 o plan B, y energía en Valdehondo), que nadie corriera peligro en todo el proyecto, y la honestidad con los bomberos y con la prensa.

| Criterios cumplidos | Final |
|---|---|
| 3 | La red que salvó la sierra |
| 2 | La red aguantó, pero no a cualquier precio |
| 1 | Lecciones aprendidas a la fuerza |
| 0 | Un proyecto para no repetir |

## Reglas de diseño

- Las opciones poco éticas nunca salen bien a la larga.
- Las cifras técnicas salen de `herramientas/calculos.py`; los costes y plazos son supuestos narrativos verosímiles (ver `datos-tecnicos.md`).
- El juego no guarda ni envía datos del alumnado.
- Puntuación tipográfica: comillas rectas (" ").

## Inspiración

Mecánicas inspiradas, sin copiar contenido, en los duelos de insultos de *The Secret of Monkey Island* (Lucasfilm Games, 1990), el tablero de deducciones de *Sherlock Holmes: Crimes & Punishments* (Frogwares, 2014) y los diagramas de dependencias de puzles descritos por Ron Gilbert.
