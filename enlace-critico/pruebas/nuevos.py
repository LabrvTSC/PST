import asyncio, sys
from playwright.async_api import async_playwright
import os, pathlib
RAIZ = pathlib.Path(__file__).resolve().parents[1]
CAPT = RAIZ / "pruebas" / "capturas"; CAPT.mkdir(exist_ok=True)
CHROME = os.environ.get("CHROME")  # opcional: ruta a un Chrome instalado
MODO = sys.argv[1] if len(sys.argv) > 1 else "completo"
errores = []
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--disable-3d-apis"], **({"executable_path": CHROME} if CHROME else {}))
        pg = await b.new_page(viewport={"width":1600,"height":900})
        pg.on("pageerror", lambda e: errores.append(str(e)))
        await pg.goto((RAIZ / "index.html").as_uri() + "?singuia")
        async def shot(n): await pg.screenshot(path=str(CAPT / f"{MODO}_{n}.png"))
        async def esperar():
            for _ in range(80):
                await pg.wait_for_timeout(70)
                if await pg.is_visible("#titular"): continue
                return
        async def pasar():
            await esperar()
            while await pg.is_visible("#dialogo"):
                await pg.click("#dialogo"); await pg.wait_for_timeout(30); await esperar()
        async def ir(l): await esperar(); await pg.click(f'.lugar[data-id="{l}"]'); await pg.wait_for_timeout(80)
        async def obj(o): await pg.click(f'.objeto[data-o="{o}"]'); await pasar()
        async def op(t):
            await esperar(); await pg.locator("#opciones .opcion", has_text=t).first.click(); await pg.wait_for_timeout(50)
        async def duelo():
            await esperar()
            while await pg.is_visible("#duelo"):
                if await pg.is_visible("#d-seguir"): await pg.click("#d-seguir"); await pg.wait_for_timeout(50); continue
                corr = await pg.evaluate("""() => { const t = document.querySelector('.d-bocadillo p').textContent;
                  for (const ac of ACTOS) for (const D of Object.values(ac.duelos||{})) { const obs = typeof D.objeciones==='function' ? D.objeciones(window.__A) : D.objeciones;
                    for (const o of obs) { const ot = o.texto.replace('{nombre}', window.__estado().nombre); if (t.includes(ot.slice(0,25))) return ARGUMENTOS[o.correcta].texto; } } return null; }""")
                ops = await pg.query_selector_all(".d-op"); el=None
                for o in ops:
                    if corr and (await o.text_content()) == corr.replace('{nombre}', 'Irene'): el = o
                if el is None:
                    print("  ! sin argumento correcto para:", await pg.text_content('.d-bocadillo p')); el = ops[0]
                await el.click(); await pg.wait_for_timeout(50)
            await pasar()
        async def charla(p, temas, extra=None):
            await pg.click(f'.persona[data-p="{p}"]'); await pasar()
            for t in temas:
                if isinstance(t, tuple):
                    await op(t[0]); await pasar(); await op(t[1]); await pasar()
                else:
                    await op(t); await pasar()
                if await pg.is_visible("#duelo"): await duelo()
                if await pg.is_visible("#minijuego"):
                    await pg.evaluate("window.__antena.set(window.__antena.objAz, window.__antena.objEl)"); await shot("minijuego")
                    await pg.click("#m-fijar"); await pasar()
            await esperar()
            if await pg.locator("#opciones .opcion", has_text="Terminar la reunión").count(): await op("Terminar la reunión")
            await pasar(); await esperar()
        async def esperar_franja(): await esperar(); await pg.click("#btn-esperar"); await pg.wait_for_timeout(80)
        async def deducir(pares):
            await pg.click("#btn-cuaderno"); await pg.click('.c-tab[data-t="pistas"]')
            for a_, b_ in pares:
                await pg.click(f'.pista[data-id="{a_}"]'); await pg.click(f'.pista[data-id="{b_}"]')
                await pg.locator("#deduccion .opcion").first.click(); await pg.wait_for_timeout(60)
            await pg.click("#c-cerrar")
        async def estado(): return await pg.evaluate("(()=>{const e=window.__estado();return {acto:e.acto,flags:e.flags,ded:e.deducciones,duelos:e.duelos}})()")
        async def siguiente_acto(): await pg.click("#btn-sig"); await pasar()

        await pg.fill("#in-nombre", "Irene")
        # ---- ACTO 2: Andrés, Bruno y cronograma
        await pg.locator("#lista-actos button", has_text="Acto 2").click(); await pasar()
        await esperar()
        if await pg.is_visible(".objeto"): await obj("cronograma")
        await pg.click("#btn-volver"); await ir("diputacion"); await charla("andres", ["Ponerle al día", "Preguntar por el acceso"])
        await esperar_franja()
        await ir("bar"); await charla("bruno", [("Hablar con el hombre", "Gracias, pero no")])
        e = await estado(); print("A2", {k: e["flags"].get(k) for k in ["permiso_paso", "cena_bruno", "cronograma_visto"]})
        # ---- ACTO 3 desde la portada
        await pg.goto((RAIZ / "index.html").as_uri() + "?singuia"); await pg.fill("#in-nombre", "Irene")
        await pg.locator("#lista-actos button", has_text="Acto 3").click(); await pasar(); await esperar()
        await obj("seguridad")
        await charla("lucia", ["protocolo de pruebas"])
        await ir("valdehondo"); await charla("rosario", [("Cumplir lo de medir", "Medir ahora")])
        e = await estado(); print("A3", {k: e["flags"].get(k) for k in ["medicion_publica"]}, "pruebas" in (await pg.evaluate("window.__estado().args")))
        await shot("a3_nuevo")
        # ---- ACTO 4: Rosario y el parte
        await pg.goto((RAIZ / "index.html").as_uri() + "?singuia"); await pg.fill("#in-nombre", "Irene")
        await pg.evaluate("1")
        await pg.locator("#lista-actos button", has_text="Acto 4").click(); await pasar(); await esperar()
        await charla("lucia", ["Cómo está la red"])
        await ir("diputacion"); await charla("rosario", ["Hablar con Rosario"])
        await ir("control"); await charla("andres", ["Coordinar", ("Enviar el parte", "Los datos reales")])
        e = await estado(); print("A4", {k: e["flags"].get(k) for k in ["generador", "generador_municipal", "parte", "margen_db"]})
        print("ERRORES:", errores)
        await b.close()
asyncio.run(main())
