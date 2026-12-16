"""Comprueba que los números del juego coinciden con herramientas/calculos.py.
Uso: python3 pruebas/coherencia.py   (requiere node, itur y numpy)
"""
import json, subprocess, sys, pathlib, contextlib, io
RAIZ = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "herramientas"))
with contextlib.redirect_stdout(io.StringIO()):
    import calculos as c
v5 = c.v5
datos = json.loads(subprocess.check_output(["node", "-e",
    "const fs=require('fs');eval(fs.readFileSync(process.argv[1],'utf8').replace(/const (DATOS|ACTOS|ARGUMENTOS|PISTAS|DEDUCCIONES|FRANJAS|PERSONAJES) =/g,'globalThis.$1 ='));console.log(JSON.stringify(DATOS))",
    str(RAIZ / "comun.js")]))
textos = "".join((RAIZ / f).read_text(encoding="utf-8") for f in ["acto1.js", "acto2.js", "acto3.js", "acto4.js"])
coma = lambda x, d=1: f"{x:.{d}f}".replace(".", ",")
fallos = []
def igual(nombre, juego, calc, tol=0.051):
    if abs(juego - calc) > tol: fallos.append(f"{nombre}: juego {juego} / cálculo {calc:.2f}")
igual("Prx 1,2 m", datos["v5"]["prx"]["mixto"], v5["prx12"])
igual("Prx 0,6 m", datos["v5"]["prx"]["pequenas"], v5["prx06"])
igual("Haz 1,2 m", datos["v5"]["haz"]["mixto"], v5["haz12"], 0.006)
igual("Haz 0,6 m", datos["v5"]["haz"]["pequenas"], v5["haz06"], 0.006)
igual("Difracción sin torre", datos["v5"]["ldif"]["riesgo"], v5["Ldif"]["actual_k43"])
igual("Elevación", datos["v5"]["el"], v5["elev_PicoRayo"])
igual("Lluvia 0,01 %", datos["v5"]["lluvia9999"], v5["A_9999"])
igual("Lluvia 0,05 %", datos["v5"]["lluvia9995"], v5["A_9995"])
igual("Umbral", datos["umbral"], c.EQ["umbral"], 0)
d, l, mf12, mf06 = v5["despejamiento"], v5["Ldif"], v5["prx12"] - c.EQ["umbral"], v5["prx06"] - c.EQ["umbral"]
esperado = [
    f"{coma(v5['G12'])} dBi", f"y la de 0,6 m, {coma(v5['G06'])}", f"de {coma(mf12)} a {coma(mf06)} dB",
    f"{coma(mf06)} dB de margen", f"{coma(v5['A_9999'])} dB de lluvia", f"{coma(v5['A_9995'])} dB de lluvia",
    f"{coma(v5['r1'])} m", f"el {round(d['actual_k43']*100)} %", f"al {round(d['actual_k23']*100)} %",
    f"{coma(l['actual_k23'])} dB", f"{coma(6*c.d1/c.L5)} m sobre la loma", f"el {round(d['torre_k43_10a']*100)} % libre",
]
for e in esperado:
    if e not in textos: fallos.append(f"No aparece en los diálogos: \"{e}\"")
print("Comprobaciones:", 9 + len(esperado), "| Fallos:", len(fallos))
for f in fallos: print(" -", f)
sys.exit(1 if fallos else 0)
