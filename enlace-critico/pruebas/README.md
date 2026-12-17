# Pruebas

| Script | Qué comprueba |
|---|---|
| `coherencia.py` | Que los valores de `DATOS` en `comun.js` y las cifras de los diálogos coinciden con `herramientas/calculos.py`. |
| `completo.py` | Partida óptima de los cuatro actos en un navegador sin pantalla; falla si hay errores de JavaScript. |
| `completo.py acto4` | Empieza directamente en el acto 4 (comprueba las decisiones previas por defecto). |
| `nuevos.py` | Recorre el contenido añadido en la versión 0.5 (Andrés, Bruno, medición pública, generador municipal, parte de situación). |
| `vago.py` | Partida dejando pasar todas las franjas: debe llegar al epílogo sin errores. |

Requisitos: Python 3.10+, Node.js, `pip install -r herramientas/requirements.txt playwright` y `python3 -m playwright install chromium`. Para usar un Chrome ya instalado: `CHROME=/ruta/a/chrome python3 pruebas/completo.py`.

Las pruebas de partida lanzan Chrome con `--disable-3d-apis` (sin escenas 3D) para ir rápidas; el 3D se revisa aparte.

Las capturas se guardan en `pruebas/capturas/` (ignorada por git).
