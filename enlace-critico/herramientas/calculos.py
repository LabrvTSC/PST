"""Cálculos técnicos de la red ficticia de Enlace crítico.
Reproducibles: python3 calculos.py  (requiere: pip install itur numpy)
Modelos: ITU-R P.837 (intensidad de lluvia), P.838-3 (atenuación específica),
P.530-17 §2.4.1 (atenuación por lluvia en trayecto), P.676 (gases), P.526 (filo de cuchillo).
"""
import json, numpy as np, warnings
warnings.filterwarnings("ignore")
from itur.models import itu837, itu838, itu676
C = 299792458.0; R_T = 6371e3; K = 4/3
LAT, LON = 37.95, -5.75                       # referencia climática: Sierra Norte de Sevilla
R001 = float(itu837.rainfall_rate(LAT, LON, 0.01).value)
EQ = dict(ptx=18.0, umbral=-70.0, perdidas=2.0, eta=0.55)   # equipo supuesto (valores típicos de catálogo)

def lam(f): return C/(f*1e9)
def ganancia(D, f): return 10*np.log10(EQ["eta"]*(np.pi*D/lam(f))**2)
def haz(D, f): return 70*lam(f)/D            # anchura de haz a -3 dB (aprox.)
def eell(f, L): return 92.45 + 20*np.log10(f) + 20*np.log10(L)
def gases(f, L): return float(itu676.gaseous_attenuation_terrestrial_path(L, f, 0, 7.5, 1013.25, 288.15, 'approx').value)
def lluvia(f, L, p, tau=90):
    k, a = itu838.rain_specific_attenuation_coefficients(f, 0, tau); k, a = float(k), float(a)
    g = k*R001**a
    r = min(2.5, 1/(0.477*L**0.633*R001**(0.073*a)*f**0.123 - 10.579*(1-np.exp(-0.024*L))))
    A001 = g*L*r
    C0 = 0.12 + 0.4*np.log10((f/10)**0.8) if f >= 10 else 0.12
    C1 = 0.07**C0 * 0.12**(1-C0); C2 = 0.855*C0 + 0.546*(1-C0); C3 = 0.139*C0 + 0.043*(1-C0)
    return A001*C1*p**(-(C2 + C3*np.log10(p)))
def balance(f, L, D):
    G = ganancia(D, f)
    prx = EQ["ptx"] + 2*G - eell(f, L) - gases(f, L) - EQ["perdidas"]
    return dict(G=G, prx=prx, mf=prx-EQ["umbral"], A_9995=lluvia(f, L, 0.05), A_9999=lluvia(f, L, 0.01))

# ---- La red: 9 emplazamientos, 8 vanos, topología en árbol
VANOS = [
  (1, "Diputación", "Pico Rayo",   22.0, 15, "troncal"),
  (2, "Pico Rayo",  "Los Llanos",  12.5, 23, "secundario"),
  (3, "Pico Rayo",  "El Robledo",  12.0, 23, "secundario"),
  (4, "Pico Rayo",  "Fuente Fría", 13.0, 23, "secundario"),
  (5, "Pico Rayo",  "Valdehondo",  20.0, 15, "troncal"),
  (6, "Valdehondo", "Peñas Negras",12.5, 23, "secundario"),
  (7, "Valdehondo", "La Umbría",   13.5, 23, "secundario"),
  (8, "Valdehondo", "Navalcerro",  12.0, 23, "secundario"),
]
tabla = []
for n, a, b, L, f, tipo in VANOS:
    D = 1.2 if tipo == "troncal" else 0.6
    bb = balance(f, L, D); b6 = balance(f, L, 0.6); b12 = balance(f, L, 1.2)
    tabla.append(dict(vano=n, extremos=f"{a} – {b}", L=L, f=f, tipo=tipo, D=D,
        prx=bb["prx"], mf=bb["mf"], A_9995=bb["A_9995"], A_9999=bb["A_9999"],
        mf06=b6["mf"], mf12=b12["mf"]))

# ---- Vano 5 en detalle
f5, L5 = 15, 20.0
d1, d2 = 18.0, 2.0                       # obstáculo (loma con pinos) a 2 km de Valdehondo
hA = 1050 + 30                           # Pico Rayo: cota 1050 m + antena a 30 m
hB0 = 690 + 24                           # Valdehondo: cota 690 m + antena a 24 m
r1 = np.sqrt(lam(f5)*d1*1e3*d2*1e3/(L5*1e3))
def abult(k): return d1*1e3*d2*1e3/(2*k*R_T)
los0 = hA + (hB0-hA)*d1/L5
cima = los0 - abult(K) - 0.45*r1          # cima de los pinos que deja libre el 45 % de F1 con k=4/3
pinos = 16.0; suelo = cima - pinos
def desp(hB, k=K, crec=0.0):
    los = hA + (hB-hA)*d1/L5
    return (los - abult(k) - (cima + crec))/r1
def J(v):  # pérdida por difracción en filo de cuchillo, ITU-R P.526 (aprox.) ; v = -sqrt(2)*h/r1
    return 0.0 if v <= -0.78 else 6.9 + 20*np.log10(np.sqrt((v-0.1)**2+1) + v - 0.1)
crec = 4.0                                 # crecimiento de los pinos en 10 años (supuesto: 0,4 m/año)
alt_torre = 6.0
casos = {
  "actual_k43": desp(hB0), "actual_k23": desp(hB0, 2/3),
  "torre_k43": desp(hB0+alt_torre), "torre_k43_10a": desp(hB0+alt_torre, crec=crec),
  "actual_k43_10a": desp(hB0, crec=crec),
}
Ldif = {k: J(-np.sqrt(2)*v) for k, v in casos.items()}
elev = np.degrees(np.arctan((hB0+alt_torre - hA)/(L5*1e3)) - L5*1e3/(2*K*R_T))
b5g = balance(f5, L5, 1.2); b5p = balance(f5, L5, 0.6)
v5 = dict(f=f5, L=L5, r1=r1, d1=d1, d2=d2, cota_pinos=cima, suelo_loma=suelo, despejamiento=casos, Ldif=Ldif,
          elev_PicoRayo=elev, haz12=haz(1.2, f5), haz06=haz(0.6, f5), G12=b5g["G"], G06=b5p["G"],
          prx12=b5g["prx"], prx06=b5p["prx"], A_9995=b5g["A_9999"]*0+b5g["A_9995"], A_9999=b5g["A_9999"])

out = dict(R001=R001, equipo=EQ, tabla=tabla, vano5=v5)

def coma(x, d=1):
    return f"{x:.{d}f}".replace(".", ",").replace("-", "−")

def documento():
    g5 = ganancia(1.2, f5); g6 = ganancia(0.6, f5); fs = eell(f5, L5); ga = gases(f5, L5)
    filas = "\n".join(
        f"| {t['vano']} | {t['extremos']} | {t['tipo']} | {coma(t['L'])} | {t['f']} | {coma(t['D'])} | {coma(t['prx'])} | {coma(t['mf'])} | {coma(t['A_9995'])} | {coma(t['A_9999'])} | {'sí' if t['mf'] >= t['A_9995'] else 'no'} | {'sí' if t['mf'] >= t['A_9999'] else 'no'} | {coma(t['mf12'])} |"
        for t in tabla)
    d = v5["despejamiento"]; l = v5["Ldif"]
    return f"""# Datos técnicos de "Enlace crítico"

Este documento lo genera `herramientas/calculos.py`. No lo edites a mano: cambia el script y vuelve a ejecutarlo (`python3 herramientas/calculos.py`). Los valores que usa el juego están en el objeto `DATOS` de `comun.js` y en los diálogos de los actos; si cambias algo aquí, cámbialo también allí.

La red, los lugares, las personas y las empresas son ficticios. Los modelos de propagación son los de las recomendaciones del UIT-R; los datos de equipo son supuestos típicos de catálogo, no de un fabricante concreto. Todo lo marcado como **supuesto narrativo** es una decisión de guion, no un resultado de cálculo.

## 1. Supuestos generales

| Parámetro | Valor | Origen |
|---|---|---|
| Referencia climática | Sierra Norte de Sevilla ({coma(LAT, 2)}° N, {coma(abs(LON), 2)}° O) | Elegida como referencia realista |
| Intensidad de lluvia superada el 0,01 % del año, R0,01 | {coma(R001)} mm/h | UIT-R P.837 (mapa digital), vía paquete `itur` |
| Potencia de transmisión | {coma(EQ['ptx'])} dBm | Supuesto |
| Umbral del receptor (BER 10⁻⁶) | {coma(EQ['umbral'])} dBm | Supuesto |
| Pérdidas de alimentadores y circuladores (total) | {coma(EQ['perdidas'])} dB | Supuesto |
| Eficiencia de las antenas | {coma(EQ['eta'], 2)} | Supuesto |
| Polarización | Vertical | Reduce la atenuación por lluvia frente a la horizontal |
| Factor de radio terrestre efectivo | k = 4/3 (y k = 2/3 para subrefracción) | Práctica habitual |

Simplificación importante: la disponibilidad de cada vano se evalúa **solo frente a la lluvia**. Un diseño real añadiría desvanecimiento por multitrayecto, indisponibilidad de equipos y objetivos de calidad (UIT-R P.530 y G.826/G.828).

Disponibilidad y tiempo de corte (año de 525.960 minutos):

| Objetivo | Porcentaje de tiempo de corte | Corte máximo al año |
|---|---|---|
| 99,95 % | 0,05 % | {coma(525960*5e-4)} min ({coma(525960*5e-4/60)} h) |
| 99,99 % | 0,01 % | {coma(525960*1e-4)} min |

## 2. La red: nueve emplazamientos, ocho vanos

Topología en árbol: Pico Rayo es el nodo central y Valdehondo el nodo del norte. En un árbol cada vano es un punto único de fallo; el vano 1 aísla toda la red del centro de control y el vano 5 aísla Valdehondo y sus tres vanos. Por eso son los troncales.

| Vano | Extremos | Tipo | Longitud (km) | f (GHz) | Antenas (m) | Nivel recibido (dBm) | Margen (dB) | Lluvia 0,05 % (dB) | Lluvia 0,01 % (dB) | ¿99,95 %? | ¿99,99 %? | Margen con 1,2 m (dB) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
{filas}

Lectura: con antenas de 0,6 m los secundarios cumplen el 99,95 % pero no el 99,99 %; con antenas de 1,2 m sí lo cumplen todos. Ese es el coste de 55.000 € del acto 1 (doce antenas más grandes y sus soportes): el importe es un **supuesto narrativo**.

## 3. Vano 5: Pico Rayo – Valdehondo

### 3.1 Balance de enlace

| Concepto | Antenas de 1,2 m | Antenas de 0,6 m |
|---|---|---|
| Frecuencia, longitud | {f5} GHz, {coma(L5)} km | {f5} GHz, {coma(L5)} km |
| Potencia de transmisión | {coma(EQ['ptx'])} dBm | {coma(EQ['ptx'])} dBm |
| Ganancia de cada antena | {coma(g5)} dBi | {coma(g6)} dBi |
| Pérdida en espacio libre | {coma(fs)} dB | {coma(fs)} dB |
| Absorción por gases (UIT-R P.676) | {coma(ga, 2)} dB | {coma(ga, 2)} dB |
| Pérdidas de alimentadores | {coma(EQ['perdidas'])} dB | {coma(EQ['perdidas'])} dB |
| **Nivel nominal recibido** | **{coma(v5['prx12'])} dBm** | **{coma(v5['prx06'])} dBm** |
| Margen sobre el umbral | {coma(v5['prx12']-EQ['umbral'])} dB | {coma(v5['prx06']-EQ['umbral'])} dB |
| Lluvia superada el 0,05 % (99,95 %) | {coma(v5['A_9995'])} dB | {coma(v5['A_9995'])} dB |
| Lluvia superada el 0,01 % (99,99 %) | {coma(v5['A_9999'])} dB | {coma(v5['A_9999'])} dB |
| ¿Cumple el 99,99 %? | sí | no |
| Anchura de haz a −3 dB (≈ 70 λ/D) | {coma(v5['haz12'], 2)}° | {coma(v5['haz06'], 2)}° |

Ganancia: G = 10·log10(η·(π·D/λ)²). Espacio libre: L = 92,45 + 20·log10(f[GHz]) + 20·log10(d[km]). Atenuación por lluvia: coeficientes k y α de UIT-R P.838-3, factor de reducción de trayecto y escalado a otros porcentajes de UIT-R P.530-17, §2.4.1.

En el juego (acto 2), Lucía resume: la mitad de diámetro son unos 6 dB menos de ganancia en cada extremo, 12 dB menos de margen; el margen del vano 5 baja de {coma(v5['prx12']-EQ['umbral'])} a {coma(v5['prx06']-EQ['umbral'])} dB, por debajo de los {coma(v5['A_9999'])} dB que exige el 99,99 %.

### 3.2 Zona de Fresnel y la loma de los pinos

| Parámetro | Valor |
|---|---|
| Pico Rayo | cota 1.050 m, antena a 30 m |
| Valdehondo | cota 690 m, antena a 24 m (30 m si se eleva la torre) |
| Obstáculo | loma con pinos de repoblación a {coma(d1)} km de Pico Rayo y {coma(d2)} km de Valdehondo |
| Radio de la 1.ª zona de Fresnel en el obstáculo, r1 = √(λ·d1·d2/d) | {coma(v5['r1'])} m |
| Cota de las copas (derivada para que quede libre el 45 % con k = 4/3) | {coma(v5['cota_pinos'])} m |
| Altura de los pinos (supuesto) / cota del suelo de la loma | 16 m / {coma(v5['suelo_loma'])} m |
| Criterio de diseño | despejamiento ≥ 60 % de r1 con k = 4/3 |

| Caso | Despejamiento (fracción de r1) | Pérdida por difracción (filo de cuchillo, UIT-R P.526) |
|---|---|---|
| Torre actual, k = 4/3 | {coma(d['actual_k43']*100,0)} % | {coma(l['actual_k43'])} dB |
| Torre actual, k = 2/3 (subrefracción) | {coma(d['actual_k23']*100,0)} % | {coma(l['actual_k23'])} dB |
| Torre actual, pinos 4 m más altos (10 años a 0,4 m/año, supuesto) | {coma(d['actual_k43_10a']*100,0)} % | {coma(l['actual_k43_10a'])} dB |
| Torre elevada 6 m, k = 4/3 | {coma(d['torre_k43']*100,0)} % | {coma(l['torre_k43'])} dB |
| Torre elevada 6 m, pinos 4 m más altos | {coma(d['torre_k43_10a']*100,0)} % | {coma(l['torre_k43_10a'])} dB |

Elevar 6 m la antena de Valdehondo sube el trayecto 6·d1/d = {coma(6*d1/L5)} m sobre la loma. El coste (9.000 €) y el plazo (dos semanas) son **supuestos narrativos**.

### 3.3 Minijuego de alineación

- Apuntamiento calculado desde Pico Rayo: azimut 47,3° (ficticio) y elevación {coma(v5['elev_PicoRayo'])}° (incluye la curvatura con k = 4/3).
- En cada partida, el apuntamiento real se desvía al azar hasta ±1,5° en azimut y ±0,4° en elevación, como el error de brújula y clinómetro.
- La señal es el nivel nominal más el diagrama de radiación de una apertura circular con iluminación parabólica (1 − r²): E(u) = 8·J2(u)/u², con u = π·(D/λ)·sen ψ. Su haz a −3 dB es 72,6·λ/D y su primer lóbulo lateral está a −24,6 dB: se puede "enganchar" un lóbulo lateral por error.
- Criterio de aceptación: nivel recibido dentro de ±2 dB del nominal (práctica habitual de puesta en servicio).
- Si la torre no se elevó, el nominal incluye {coma(l['actual_k43'])} dB de difracción.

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
"""

if __name__ == "__main__":
    import os
    aqui = os.path.dirname(os.path.abspath(__file__))
    json.dump(out, open(os.path.join(aqui, "resultados.json"), "w"), indent=1, ensure_ascii=False, default=float)
    destino = os.path.join(aqui, "..", "docs", "datos-tecnicos.md")
    if os.path.isdir(os.path.dirname(destino)):
        open(destino, "w").write(documento())
        print("Escrito docs/datos-tecnicos.md")
    print(f"R0,01 = {R001:.1f} mm/h")
    for t in tabla:
        print(f"V{t['vano']} {t['extremos']:26s} {t['L']:5.1f} km {t['f']} GHz D={t['D']} Prx={t['prx']:6.1f} MF={t['mf']:5.1f} A99,95={t['A_9995']:5.1f} A99,99={t['A_9999']:5.1f}")
