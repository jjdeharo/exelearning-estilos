// SPDX-License-Identifier: AGPL-3.0-or-later
// Dibuja compartir.jpg (1200 × 630), la imagen con la que se comparte la portada, con
// capturas de los ejemplos: node herramientas/tarjeta.cjs http://localhost:8080/
const { chromium } = require('playwright');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const raiz = path.resolve(__dirname, '..');
const base = process.argv[2];

(async () => {
    const navegador = await chromium.launch();
    const capturar = async (estilo, ancho, alto, recorte) => {
        const contexto = await navegador.newContext({ viewport: { width: ancho, height: alto }, deviceScaleFactor: 2, colorScheme: 'light', locale: 'es-ES' });
        const pagina = await contexto.newPage();
        await pagina.goto(`${base}${estilo}/html/la-formula-general.html`);
        await pagina.waitForSelector('mjx-container svg, mjx-container mjx-math');
        await pagina.waitForTimeout(2500);
        const imagen = await pagina.screenshot(recorte ? { clip: await pagina.locator(recorte).boundingBox() } : {});
        await contexto.close();
        return `data:image/png;base64,${imagen.toString('base64')}`;
    };
    const windows = await capturar('windows', 1088, 680);
    const consola = await capturar('consola', 860, 580, '.exe-content');
    const android = await capturar('android', 900, 900, '.and-movil');
    const letra = (archivo) => `data:font/woff2;base64,${fs.readFileSync(path.join(raiz, 'windows/theme/fonts', archivo)).toString('base64')}`;
    const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
    await pagina.setContent(`<!DOCTYPE html><html lang="es"><style>
        @font-face { font-family: T; font-weight: 400; src: url(${letra('selawk.woff2')}); }
        @font-face { font-family: T; font-weight: 600; src: url(${letra('selawksb.woff2')}); }
        body { margin: 0; width: 1200px; height: 630px; position: relative; overflow: hidden; color: #fff; font-family: T;
            background: radial-gradient(60rem 40rem at 85% 10%, #1f7a78, transparent 70%), linear-gradient(160deg, #123047, #0c1c2b); }
        h1 { position: absolute; left: 48px; top: 34px; margin: 0; font-size: 56px; line-height: 1.1; font-weight: 600; }
        p { position: absolute; left: 50px; top: 102px; margin: 0; font-size: 30px; color: #bfe6e2; }
        img { position: absolute; box-shadow: 0 18px 44px rgb(0 0 0 / .5); }
        .w { left: 48px; top: 168px; width: 576px; border-radius: 10px; }
        .c { left: 404px; top: 270px; width: 464px; border-radius: 10px; }
        .a { left: 896px; top: 36px; width: 256px; border-radius: 42px; }
        small { position: absolute; left: 50px; bottom: 20px; font-size: 17px; color: #bfe6e2; }
    </style><h1>Estilos para eXeLearning</h1><p>Windows, Consola y Android</p>
    <img class="w" src="${windows}"><img class="c" src="${consola}"><img class="a" src="${android}">
    <small>@jjdeharo · CC BY-SA 4.0</small></html>`);
    await pagina.evaluate(() => document.fonts.ready);
    await pagina.waitForTimeout(500);
    const temporal = path.join(os.tmpdir(), `tarjeta-${process.pid}.png`);
    await pagina.screenshot({ path: temporal });
    await navegador.close();
    const salida = path.join(raiz, 'compartir.jpg');
    const xmp = `${temporal}.xmp`;
    fs.writeFileSync(xmp, `<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:cc="http://creativecommons.org/ns#"><dc:creator><rdf:Seq><rdf:li>Juan José de Haro</rdf:li></rdf:Seq></dc:creator><dc:rights><rdf:Alt><rdf:li xml:lang="x-default">© Juan José de Haro, CC BY-SA 4.0</rdf:li></rdf:Alt></dc:rights><cc:license rdf:resource="https://creativecommons.org/licenses/by-sa/4.0/"/></rdf:Description></rdf:RDF></x:xmpmeta>`);
    execFileSync('convert', [temporal, '-resize', '1200x630', '-profile', `xmp:${xmp}`, '-quality', '90', salida]);
    fs.unlinkSync(xmp);
    fs.unlinkSync(temporal);
})();
