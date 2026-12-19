#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Añade al ejemplo publicado la tarjeta con la que se ve su enlace al compartirlo.

Lo usa la publicación de la web, después de empaquetar: así no entra en el .elpx.

Uso: python3 herramientas/enlazar_tarjeta.py CARPETA_DEL_ESTILO
"""
from pathlib import Path
import html
import re
import sys

raiz = Path(sys.argv[1]).resolve()
assert (raiz / "compartir.jpg").is_file(), "Falta compartir.jpg (herramientas/tarjeta.cjs)"
web = f"https://jjdeharo.github.io/exelearning-estilos/{raiz.name}/"
pagina = raiz / "index.html"
codigo = pagina.read_text()
assert "og:image" not in codigo, "La página ya tiene tarjeta"
descripcion = html.unescape(re.search(r'<meta name="description" content="([^"]*)"', codigo).group(1))
datos = {
    "og:type": "website",
    "og:locale": "es_ES",
    "og:url": web,
    "og:title": f"{raiz.name.capitalize()}, estilo para eXeLearning",
    "og:description": descripcion,
    "og:image": web + "compartir.jpg",
    "og:image:width": "1200",
    "og:image:height": "630",
    "og:image:alt": f"Una página del ejemplo con el estilo {raiz.name.capitalize()}",
}
etiquetas = "".join(f'<meta property="{clave}" content="{html.escape(valor)}">\n' for clave, valor in datos.items())
pagina.write_text(codigo.replace("</head>", etiquetas + '<meta name="twitter:card" content="summary_large_image">\n</head>', 1))
