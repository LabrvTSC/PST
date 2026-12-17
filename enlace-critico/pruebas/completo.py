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
        if MODO == "completo":
            await pg.locator("#lista-actos button").first.click(); await pasar()
            # ---- ACTO 1
            for o in ["pliego","cuaderno","calendario"]: await obj(o)
            await charla("carmen", ["Tomás","correo"]); await ir("oficina"); await obj("correo"); await pg.click("#btn-volver")
            await ir("ayuntamiento"); await charla("rosario", ["permiso"])
            await ir("bar"); await charla("paco", [("Sentarte","preocupa"), "ayuda con los vecinos"])
            await ir("oficina"); await charla("carmen", ["formación"])
            await ir("sala"); await charla("lucia", ["Presentarte","futuro"])
            await ir("bar"); await charla("paco", ["vecinos"])
            await ir("oficina"); await charla("carmen", ["respaldo"])
            await ir("oficina"); await charla("javier", ["pliego"])
            await deducir([("p1","p2"),("p3","p4"),("p2","p5")])
            await esperar_franja(); await pasar(); await duelo(); await pg.wait_for_timeout(300); await shot("fin1")
            print("ACTO1", (await estado())["duelos"])
            await siguiente_acto()
            # ---- ACTO 2
            for o in ["ofertas","catalogo","contrato"]: await obj(o)
            await charla("javier", ["subcontrata"])
            await ir("sala"); await charla("lucia", ["0,6","camino crítico"])
            await ir("bar"); await charla("paco", ["subcontratas","pueblo"])
            await ir("oficina"); await charla("carmen", ["proyecto","compra mixta",("subcontrata","Montajes Sierra"),"comité"])
            await ir("almacen"); await charla("marta", ["Negociar"])
            await deducir([("p6","p7")])
            
            e = await estado(); print("ACTO2 antes final", e["flags"].get("antenas"), e["flags"].get("subcontrata"))
            # quedan franjas: dejar pasar hasta el final
            for _ in range(3):
                await esperar()
                if await pg.is_visible("#btn-esperar") and not await pg.is_visible("#dialogo"): await esperar_franja()
            await pasar(); await duelo(); await pg.wait_for_timeout(300); await shot("fin2")
            e = await estado(); print("ACTO2", e["flags"].get("plazo"), e["duelos"])
            await siguiente_acto()
            # ---- ACTO 3
            await charla("lucia", [("perfil","Elevamos")])
            await ir("obra"); await charla("paco", [("Planificar","Esperamos"),"Tomás"])
            await ir("bar"); await charla("tomas", ["Hablar con Tomás"])
            await ir("obra"); await charla("paco", ["Alinear"])
            await ir("oficina"); await obj("facturas"); await charla("carmen", ["avance","comisiones"])
            await deducir([("p8","p9")])
            for _ in range(3):
                await esperar()
                if await pg.is_visible("#btn-esperar") and not await pg.is_visible("#dialogo"): await esperar_franja()
            await pasar(); await op("dirección general"); await pasar(); await pg.wait_for_timeout(300); await shot("fin3")
            e = await estado(); print("ACTO3", {k:e["flags"].get(k) for k in ["fresnel","alineacion","incidente","etica","tomas_hablo"]})
            await siguiente_acto()
        else:
            await pg.locator("#lista-actos button", has_text="Acto 4").click(); await pasar()
        # ---- ACTO 4
        await charla("lucia", ["Cómo está","plan B"])
        await ir("puesto"); await charla("elena", [("Ofrecer","verdad"),"escolta"])
        await ir("puesto"); await shot("puesto2")
        print("temas paco:", await pg.evaluate("Array.from(document.querySelectorAll('.persona')).map(p=>p.dataset.p+':'+p.textContent.trim())"))
        await charla("paco", [("generador","escolta")])
        await pasar(); await duelo(); await pg.wait_for_timeout(300); await shot("fin4")
        e = await estado(); print("ACTO4", {k:e["flags"].get(k) for k in ["generador","margen","ruta_alt","elena_verdad","prensa","valdehondo_caido","cayo_v5"]})
        print("ERRORES:", errores)
        await b.close()
asyncio.run(main())
