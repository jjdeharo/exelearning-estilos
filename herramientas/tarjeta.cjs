// SPDX-License-Identifier: AGPL-3.0-or-later
// Dibuja las imágenes con las que se comparten los enlaces (1200 × 630), con capturas de
// los ejemplos: compartir.jpg, la de la portada, y <estilo>/compartir.jpg, la de cada uno.
// node herramientas/tarjeta.cjs http://localhost:8080/
const { chromium } = require('playwright');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const raiz = path.resolve(__dirname, '..');
const base = process.argv[2];

(async () => {
    const navegador = await chromium.launch();
    const capturar = async (estilo, ancho, alto, recorte, preparar) => {
        const contexto = await navegador.newContext({ viewport: { width: ancho, height: alto }, deviceScaleFactor: 2, colorScheme: 'light', locale: 'es-ES' });
        const pagina = await contexto.newPage();
        await pagina.goto(`${base}${estilo}/html/la-formula-general.html`);
        await pagina.waitForSelector('mjx-container svg, mjx-container mjx-math');
        await pagina.waitForTimeout(2500);
        if (preparar) await pagina.evaluate(preparar);
        await pagina.waitForTimeout(1500);
        const zona = recorte && await pagina.locator(recorte).boundingBox();
        // En Consola, el pie con la licencia queda fuera de la ventana.
        const pie = estilo === 'consola' && await pagina.locator('.cli-pie').boundingBox();
        if (pie && pie.y > zona.y && pie.y < zona.y + zona.height) zona.height = pie.y - zona.y;
        const imagen = await pagina.screenshot(zona ? { clip: zona } : {});
        await contexto.close();
        return `data:image/png;base64,${imagen.toString('base64')}`;
    };
    const letra = (archivo) => `data:font/woff2;base64,${fs.readFileSync(path.join(raiz, 'windows/theme/fonts', archivo)).toString('base64')}`;
    const comun = `
        @font-face { font-family: T; font-weight: 400; src: url(${letra('selawk.woff2')}); }
        @font-face { font-family: T; font-weight: 600; src: url(${letra('selawksb.woff2')}); }
        body { margin: 0; width: 1200px; height: 630px; position: relative; overflow: hidden; color: #fff; font-family: T;
            background: radial-gradient(60rem 40rem at 85% 10%, #1f7a78, transparent 70%), linear-gradient(160deg, #123047, #0c1c2b); }
        h1, p, small, img { position: absolute; margin: 0; }
        h1 { left: 48px; top: 34px; font-size: 56px; line-height: 1.1; font-weight: 600; }
        p { left: 50px; top: 102px; font-size: 30px; line-height: 1.25; color: #bfe6e2; }
        img { border-radius: 10px; box-shadow: 0 18px 44px rgb(0 0 0 / .5); }
        small { left: 50px; bottom: 20px; font-size: 17px; color: #bfe6e2; }`;
    const xmp = `<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:cc="http://creativecommons.org/ns#"><dc:creator><rdf:Seq><rdf:li>Juan José de Haro</rdf:li></rdf:Seq></dc:creator><dc:rights><rdf:Alt><rdf:li xml:lang="x-default">© Juan José de Haro, CC BY-SA 4.0</rdf:li></rdf:Alt></dc:rights><cc:license rdf:resource="https://creativecommons.org/licenses/by-sa/4.0/"/></rdf:Description></rdf:RDF></x:xmpmeta>`;
    const dibujar = async (salida, titulo, subtitulo, css, imagenes) => {
        const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
        await pagina.setContent(`<!DOCTYPE html><html lang="es"><style>${comun}${css}</style><h1>${titulo}</h1><p>${subtitulo}</p>
            ${imagenes.map((imagen, i) => `<img class="i${i}" src="${imagen}">`).join('')}<small>@jjdeharo · CC BY-SA 4.0</small></html>`);
        await pagina.evaluate(() => document.fonts.ready);
        await pagina.waitForTimeout(500);
        const temporal = path.join(os.tmpdir(), `tarjeta-${process.pid}`);
        await pagina.screenshot({ path: `${temporal}.png` });
        await pagina.close();
        fs.writeFileSync(`${temporal}.xmp`, xmp);
        execFileSync('convert', [`${temporal}.png`, '-resize', '1200x630', '-profile', `xmp:${temporal}.xmp`, '-quality', '90', path.join(raiz, salida)]);
        fs.unlinkSync(`${temporal}.png`);
        fs.unlinkSync(`${temporal}.xmp`);
    };

    const windows = await capturar('windows', 1088, 680);
    const consola = await capturar('consola', 860, 580, '.exe-content');
    const android = await capturar('android', 900, 900, '.and-movil');
    await dibujar('compartir.jpg', 'Estilos para eXeLearning', 'Windows, Consola y Android', `
        .i0 { left: 48px; top: 168px; width: 576px; }
        .i1 { left: 404px; top: 270px; width: 464px; }
        .i2 { left: 896px; top: 36px; width: 256px; border-radius: 42px; }`, [windows, consola, android]);

    // Cada estilo, con su nombre en una columna y su captura al lado.
    const columna = 'h1 { top: 190px; } p { top: 264px; width: 260px; }';
    const ancha = `${columna} .i0 { right: 40px; top: 62px; width: 810px; }`;
    const subtitulo = 'Estilo para eXeLearning';
    await dibujar('windows/compartir.jpg', 'Windows', subtitulo, ancha, [await capturar('windows', 1088, 680)]);
    await dibujar('consola/compartir.jpg', 'Consola', subtitulo, ancha, [await capturar('consola', 1120, 700, '.exe-content')]);
    await dibujar('android/compartir.jpg', 'Android', subtitulo, `${columna}
        .i0 { left: 350px; top: 180px; width: 552px; border-radius: 44px; }
        .i1 { left: 926px; top: 48px; width: 246px; border-radius: 40px; }`, [await capturar('android', 1200, 700, '.and-movil', () => document.querySelector('.and-girar').click()), android]);
    await navegador.close();
})();
