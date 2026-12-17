import asyncio
from playwright.async_api import async_playwright
import os, pathlib
RAIZ = pathlib.Path(__file__).resolve().parents[1]
CAPT = RAIZ / "pruebas" / "capturas"; CAPT.mkdir(exist_ok=True)
CHROME = os.environ.get("CHROME")  # opcional: ruta a un Chrome instalado
err=[]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--disable-3d-apis"], **({"executable_path": CHROME} if CHROME else {}))
        pg = await b.new_page(viewport={"width":1600,"height":900}); pg.on("pageerror", lambda e: err.append(str(e)))
        await pg.goto((RAIZ / "index.html").as_uri() + "?singuia"); await pg.fill("#in-nombre","Vago")
        await pg.locator("#lista-actos button").first.click()
        for paso in range(1500):
            await pg.wait_for_timeout(60)
            if await pg.is_visible("#titular"): continue
            if await pg.is_visible("#dialogo"): await pg.click("#dialogo"); continue
            if await pg.is_visible("#d-seguir"): await pg.click("#d-seguir"); continue
            if await pg.is_visible("#duelo"): await pg.locator(".d-op").first.click(); continue
            if await pg.is_visible("#opciones"): await pg.locator("#opciones .opcion").first.click(); continue
            if await pg.is_visible("#btn-sig"):
                print("fin acto:", await pg.text_content(".final-caja h2")); await pg.click("#btn-sig"); continue
            if await pg.is_visible("#final .final-caja"):
                print("EPILOGO:", await pg.text_content(".final-caja h2")); await pg.screenshot(path=str(CAPT / "vago_fin.png")); break
            if await pg.is_visible("#btn-volver"): await pg.click("#btn-volver"); continue
            if await pg.is_visible("#btn-esperar"): await pg.click("#btn-esperar"); continue
        print("flags:", await pg.evaluate("JSON.stringify(window.__estado().flags)"))
        print("ERRORES:", err); await b.close()
asyncio.run(main())
