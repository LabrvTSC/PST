# Datos técnicos de "Enlace crítico"

Este documento lo genera `herramientas/calculos.py`. No lo edites a mano: cambia el script y vuelve a ejecutarlo (`python3 herramientas/calculos.py`). Los valores que usa el juego están en el objeto `DATOS` de `comun.js` y en los diálogos de los actos; si cambias algo aquí, cámbialo también allí.

La red, los lugares, las personas y las empresas son ficticios. Los modelos de propagación son los de las recomendaciones del UIT-R; los datos de equipo son supuestos típicos de catálogo, no de un fabricante concreto. Todo lo marcado como **supuesto narrativo** es una decisión de guion, no un resultado de cálculo.

## 1. Supuestos generales

| Parámetro | Valor | Origen |
|---|---|---|
| Referencia climática | Sierra Norte de Sevilla (37,95° N, 5,75° O) | Elegida como referencia realista |
| Intensidad de lluvia superada el 0,01 % del año, R0,01 | 30,0 mm/h | UIT-R P.837 (mapa digital), vía paquete `itur` |
| Potencia de transmisión | 18,0 dBm | Supuesto |
| Umbral del receptor (BER 10⁻⁶) | −70,0 dBm | Supuesto |
| Pérdidas de alimentadores y circuladores (total) | 2,0 dB | Supuesto |
| Eficiencia de las antenas | 0,55 | Supuesto |
| Polarización | Vertical | Reduce la atenuación por lluvia frente a la horizontal |
| Factor de radio terrestre efectivo | k = 4/3 (y k = 2/3 para subrefracción) | Práctica habitual |

Simplificación importante: la disponibilidad de cada vano se evalúa **solo frente a la lluvia**. Un diseño real añadiría desvanecimiento por multitrayecto, indisponibilidad de equipos y objetivos de calidad (UIT-R P.530 y G.826/G.828).

Disponibilidad y tiempo de corte (año de 525.960 minutos):

| Objetivo | Porcentaje de tiempo de corte | Corte máximo al año |
|---|---|---|
| 99,95 % | 0,05 % | 263,0 min (4,4 h) |
| 99,99 % | 0,01 % | 52,6 min |

## 2. La red: nueve emplazamientos, ocho vanos

Topología en árbol: Pico Rayo es el nodo central y Valdehondo el nodo del norte. En un árbol cada vano es un punto único de fallo; el vano 1 aísla toda la red del centro de control y el vano 5 aísla Valdehondo y sus tres vanos. Por eso son los troncales.

| Vano | Extremos | Tipo | Longitud (km) | f (GHz) | Antenas (m) | Nivel recibido (dBm) | Margen (dB) | Lluvia 0,05 % (dB) | Lluvia 0,01 % (dB) | ¿99,95 %? | ¿99,99 %? | Margen con 1,2 m (dB) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Diputación – Pico Rayo | troncal | 22,0 | 15 | 1,2 | −41,6 | 28,4 | 11,4 | 21,7 | sí | sí | 28,4 |
| 2 | Pico Rayo – Los Llanos | secundario | 12,5 | 23 | 0,6 | −46,8 | 23,2 | 13,3 | 25,4 | sí | no | 35,2 |
| 3 | Pico Rayo – El Robledo | secundario | 12,0 | 23 | 0,6 | −46,4 | 23,6 | 12,9 | 24,7 | sí | no | 35,7 |
| 4 | Pico Rayo – Fuente Fría | secundario | 13,0 | 23 | 0,6 | −47,3 | 22,7 | 13,7 | 26,2 | sí | no | 34,8 |
| 5 | Pico Rayo – Valdehondo | troncal | 20,0 | 15 | 1,2 | −40,7 | 29,3 | 10,6 | 20,3 | sí | sí | 29,3 |
| 6 | Valdehondo – Peñas Negras | secundario | 12,5 | 23 | 0,6 | −46,8 | 23,2 | 13,3 | 25,4 | sí | no | 35,2 |
| 7 | Valdehondo – La Umbría | secundario | 13,5 | 23 | 0,6 | −47,7 | 22,3 | 14,1 | 26,9 | sí | no | 34,3 |
| 8 | Valdehondo – Navalcerro | secundario | 12,0 | 23 | 0,6 | −46,4 | 23,6 | 12,9 | 24,7 | sí | no | 35,7 |

Lectura: con antenas de 0,6 m los secundarios cumplen el 99,95 % pero no el 99,99 %; con antenas de 1,2 m sí lo cumplen todos. Ese es el coste de 55.000 € del acto 1 (doce antenas más grandes y sus soportes): el importe es un **supuesto narrativo**.

## 3. Vano 5: Pico Rayo – Valdehondo

### 3.1 Balance de enlace

| Concepto | Antenas de 1,2 m | Antenas de 0,6 m |
|---|---|---|
| Frecuencia, longitud | 15 GHz, 20,0 km | 15 GHz, 20,0 km |
| Potencia de transmisión | 18,0 dBm | 18,0 dBm |
| Ganancia de cada antena | 42,9 dBi | 36,9 dBi |
| Pérdida en espacio libre | 142,0 dB | 142,0 dB |
| Absorción por gases (UIT-R P.676) | 0,58 dB | 0,58 dB |
| Pérdidas de alimentadores | 2,0 dB | 2,0 dB |
| **Nivel nominal recibido** | **−40,7 dBm** | **−52,8 dBm** |
| Margen sobre el umbral | 29,3 dB | 17,2 dB |
| Lluvia superada el 0,05 % (99,95 %) | 10,6 dB | 10,6 dB |
| Lluvia superada el 0,01 % (99,99 %) | 20,3 dB | 20,3 dB |
| ¿Cumple el 99,99 %? | sí | no |
| Anchura de haz a −3 dB (≈ 70 λ/D) | 1,17° | 2,33° |

Ganancia: G = 10·log10(η·(π·D/λ)²). Espacio libre: L = 92,45 + 20·log10(f[GHz]) + 20·log10(d[km]). Atenuación por lluvia: coeficientes k y α de UIT-R P.838-3, factor de reducción de trayecto y escalado a otros porcentajes de UIT-R P.530-17, §2.4.1.

En el juego (acto 2), Lucía resume: la mitad de diámetro son unos 6 dB menos de ganancia en cada extremo, 12 dB menos de margen; el margen del vano 5 baja de 29,3 a 17,2 dB, por debajo de los 20,3 dB que exige el 99,99 %.

### 3.2 Zona de Fresnel y la loma de los pinos

| Parámetro | Valor |
|---|---|
| Pico Rayo | cota 1.050 m, antena a 30 m |
| Valdehondo | cota 690 m, antena a 24 m (30 m si se eleva la torre) |
| Obstáculo | loma con pinos de repoblación a 18,0 km de Pico Rayo y 2,0 km de Valdehondo |
| Radio de la 1.ª zona de Fresnel en el obstáculo, r1 = √(λ·d1·d2/d) | 6,0 m |
| Cota de las copas (derivada para que quede libre el 45 % con k = 4/3) | 745,8 m |
| Altura de los pinos (supuesto) / cota del suelo de la loma | 16 m / 729,8 m |
| Criterio de diseño | despejamiento ≥ 60 % de r1 con k = 4/3 |

| Caso | Despejamiento (fracción de r1) | Pérdida por difracción (filo de cuchillo, UIT-R P.526) |
|---|---|---|
| Torre actual, k = 4/3 | 45 % | 1,0 dB |
| Torre actual, k = 2/3 (subrefracción) | 10 % | 4,9 dB |
| Torre actual, pinos 4 m más altos (10 años a 0,4 m/año, supuesto) | −22 % | 8,7 dB |
| Torre elevada 6 m, k = 4/3 | 135 % | 0,0 dB |
| Torre elevada 6 m, pinos 4 m más altos | 68 % | 0,0 dB |

Elevar 6 m la antena de Valdehondo sube el trayecto 6·d1/d = 5,4 m sobre la loma. El coste (9.000 €) y el plazo (dos semanas) son **supuestos narrativos**.

### 3.3 Minijuego de alineación

- Apuntamiento calculado desde Pico Rayo: azimut 47,3° (ficticio) y elevación −1,1° (incluye la curvatura con k = 4/3).
- En cada partida, el apuntamiento real se desvía al azar hasta ±1,5° en azimut y ±0,4° en elevación, como el error de brújula y clinómetro.
- La señal es el nivel nominal más el diagrama de radiación de una apertura circular con iluminación parabólica (1 − r²): E(u) = 8·J2(u)/u², con u = π·(D/λ)·sen ψ. Su haz a −3 dB es 72,6·λ/D y su primer lóbulo lateral está a −24,6 dB: se puede "enganchar" un lóbulo lateral por error.
- Criterio de aceptación: nivel recibido dentro de ±2 dB del nominal (práctica habitual de puesta en servicio).
- Si la torre no se elevó, el nominal incluye 1,0 dB de difracción.

### 3.4 Acto 4: el incendio

Margen durante el incendio = nivel nominal − pérdida de apuntamiento − pérdida por el fuego − umbral.

| Situación | Pérdida extra por el fuego |
|---|---|
| Torre elevada: el humo caliente cruza el trayecto | 8 dB |
| Torre sin elevar: las llamas de la loma llegan a la zona de Fresnel | 25 dB |

Son **supuestos narrativos**, coherentes en orden de magnitud con medidas de laboratorio que encuentran atenuaciones de 1,0 a 4,5 dB por metro de llama a frecuencias de microondas (Mphale, Luhanga y Heron, 2008) y de 1,6 a 5,8 dB en llama de pino entre 8 y 10,5 GHz (Mphale y Heron, 2007). El juego considera "bueno" un margen de al menos 6 dB (para absorber el movimiento de la torre por las rachas), "justo" entre 0 y 6 dB y "caído" por debajo de 0 dB.

Si el plazo se adelantó y no hay protocolo de pruebas, un conector con humedad en Valdehondo queda sin detectar y resta 3 dB más (supuesto narrativo).

Baterías de Valdehondo (supuesto narrativo): corte de red a las 14:30, autonomía de unas diez horas. Franjas del acto 4: martes tarde, martes noche y miércoles madrugada; si no llega el generador, el emplazamiento se apaga poco después de medianoche.

## 4. Calendario, plazos y costes

La semana 1 empieza el lunes 1 de febrero. El año no se nombra en el juego.

| Semana | Fechas aproximadas | Acto | Hito |
|---|---|---|---|
| 1–3 | febrero | 1 | Reunión de arranque el viernes de la semana 3 |
| 5–6 | marzo | 2 | Compras, subcontrata y comité de seguimiento |
| 10–11 | abril | 3 | Obra en Pico Rayo, alineación y decisión ética |
| 15 | mediados de mayo | 4 | Incendio con la red en pruebas |
| — | 14 de mayo | — | Fecha que quiere el diputado (antes de las elecciones municipales de finales de mayo) |
| — | mediados de junio | — | Inauguración prevista en el contrato |

| Concepto | Valor (supuesto narrativo) |
|---|---|
| Cumplir el 99,99 % en los ocho vanos | 55.000 € y dos meses |
| Alturas Express / Montajes Sierra | 38.000 € en tres semanas / 52.000 € en cuatro semanas (diferencia: 14.000 €) |
| Antenas de 1,2 m de Telemicro | plazo de 4 a 10 semanas por retraso del fabricante |
| Antenas de 1,2 m de Radiomontes | tres semanas, un 30 % más caras |
| Penalización por retraso del proveedor | 0,5 % del pedido por semana |
| Elevar 6 m la torre de Valdehondo | 9.000 € y dos semanas |
| Límite de viento para trabajos en altura (plan de Montajes Sierra) | 50 km/h; el día del acto 3 hay rachas de 70 km/h |
| Autorización de paso de vehículos pesados por la pista forestal | dos o tres semanas de trámite |

Cronograma del acto 2 (supuestos narrativos coherentes con el calendario): torres y soportes en las semanas 6 a 9; montar las antenas de un vano, una semana; alinear, una semana; pruebas de aceptación, cuatro semanas. Con las antenas de Radiomontes (pedido en la semana 5, tres semanas de plazo) las pruebas terminan en la semana 15, la del 14 de mayo; con las de Telemicro (diez semanas) el vano 5 no se acepta antes de la semana 21, a finales de junio.

## 5. Exposición a campos electromagnéticos (acto 3)

En la medición pública de Valdehondo el medidor marca menos de 0,5 V/m (valor narrativo, habitual en entornos rurales). El nivel de referencia para el público en general que fija el Real Decreto 1066/2001 entre 2 y 300 GHz es de 61 V/m (10 W/m²).

## 6. Fuentes

- UIT-R P.530-17: datos de propagación y métodos de predicción para sistemas terrenales con visibilidad directa. https://www.itu.int/rec/R-REC-P.530/es
- UIT-R P.838-3: modelo de la atenuación específica debida a la lluvia. https://www.itu.int/rec/R-REC-P.838/es
- UIT-R P.837: características de la precipitación para modelos de propagación. https://www.itu.int/rec/R-REC-P.837/es
- UIT-R P.676: atenuación debida a los gases atmosféricos. https://www.itu.int/rec/R-REC-P.676/es
- UIT-R P.526: propagación por difracción. https://www.itu.int/rec/R-REC-P.526/es
- Real Decreto 1066/2001, de 28 de septiembre (BOE-A-2001-18256), anexo II. https://www.boe.es/eli/es/rd/2001/09/28/1066/con
- Paquete `itur` (implementación en Python de las recomendaciones UIT-R de propagación). https://github.com/inigodelportillo/ITU-Rpy
- Mphale, K. M., Luhanga, P. V. C. y Heron, M. L. (2008). Microwave attenuation in forest fuel flames. Combustion and Flame, 154(4), 728–739. https://researchonline.jcu.edu.au/6105/
- Mphale, K. y Heron, M. (2007). Microwave measurement of electron density and collision frequency of a pine fire. Journal of Physics D: Applied Physics, 40, 2818–2825. https://researchonline.jcu.edu.au/2587/
