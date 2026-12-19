#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Dibuja los fondos de escritorio del estilo Windows: una colina al sol y la misma de noche.

Uso: python3 windows/scripts/fondos.py windows/theme/img
"""
import random, sys
destino = sys.argv[1]
AVISO = '<!-- SPDX-License-Identifier: AGPL-3.0-or-later. Juan José de Haro (@jjdeharo), 2026. Dibujo propio. -->'

def nube(x, y, s, o=1):
    partes = [(-150, 18, 120, 34), (-70, -8, 110, 52), (25, -30, 130, 70), (125, -2, 115, 50), (210, 20, 110, 30), (30, 24, 250, 30)]
    return f'<g transform="translate({x} {y}) scale({s})" opacity="{o}">' + ''.join(
        f'<ellipse cx="{a}" cy="{b}" rx="{c}" ry="{d}" fill="url(#n)"/>' for a, b, c, d in partes) + '</g>'

def escena(c, cielo_extra, colina_extra):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMax slice">
{AVISO}
<defs>
<linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{c['c1']}"/><stop offset=".45" stop-color="{c['c2']}"/><stop offset=".78" stop-color="{c['c3']}"/></linearGradient>
<radialGradient id="n"><stop offset="0" stop-color="{c['n']}" stop-opacity=".95"/><stop offset=".55" stop-color="{c['n']}" stop-opacity=".55"/><stop offset="1" stop-color="{c['n']}" stop-opacity="0"/></radialGradient>
<linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{c['l1']}"/><stop offset="1" stop-color="{c['l2']}"/></linearGradient>
<linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{c['m1']}"/><stop offset="1" stop-color="{c['m2']}"/></linearGradient>
<linearGradient id="h" x1=".2" y1="0" x2=".45" y2="1"><stop offset="0" stop-color="{c['h1']}"/><stop offset=".5" stop-color="{c['h2']}"/><stop offset="1" stop-color="{c['h3']}"/></linearGradient>
<radialGradient id="s"><stop offset="0" stop-color="{c['s']}" stop-opacity=".75"/><stop offset="1" stop-color="{c['s']}" stop-opacity="0"/></radialGradient>
<radialGradient id="o"><stop offset="0" stop-color="{c['o']}" stop-opacity=".6"/><stop offset="1" stop-color="{c['o']}" stop-opacity="0"/></radialGradient>
<radialGradient id="a"><stop offset="0" stop-color="{c['a']}" stop-opacity="{c['b']}"/><stop offset=".4" stop-color="{c['a']}" stop-opacity="{c['b'] / 4}"/><stop offset="1" stop-color="{c['a']}" stop-opacity="0"/></radialGradient>
<clipPath id="k"><path d="M0 838C260 700 560 640 900 668C1270 698 1600 790 1920 742V1080H0Z"/></clipPath>
</defs>
<rect width="1920" height="1080" fill="url(#c)"/>
{cielo_extra}
<path d="M0 742C150 700 250 716 380 690C520 662 640 700 800 690C980 678 1080 640 1260 656C1440 672 1560 634 1700 650C1800 660 1870 646 1920 640V1080H0Z" fill="url(#l)"/>
<path d="M980 760C1200 690 1420 640 1640 650C1760 656 1860 676 1920 694V1080H980Z" fill="url(#m)"/>
<path d="M0 838C260 700 560 640 900 668C1270 698 1600 790 1920 742V1080H0Z" fill="url(#h)"/>
<g clip-path="url(#k)">{colina_extra}</g>
</svg>
'''

dia = dict(c1='#1f6fcf', c2='#62aceb', c3='#d3ecfb', n='#ffffff', l1='#8fb9c9', l2='#7fae9a', m1='#8ec25a', m2='#5a9a3a',
           h1='#a6d84f', h2='#62b036', h3='#2f7d2a', s='#dcf57c', o='#1f6a2a', a='#ffffff', b=.6)
manchas = ('<ellipse cx="620" cy="720" rx="520" ry="110" fill="url(#s)"/><ellipse cx="1500" cy="880" rx="560" ry="120" fill="url(#s)" opacity=".6"/>'
           '<ellipse cx="1180" cy="800" rx="480" ry="70" fill="url(#o)" opacity=".55"/><ellipse cx="160" cy="960" rx="520" ry="130" fill="url(#o)"/><ellipse cx="900" cy="1060" rx="900" ry="110" fill="url(#o)" opacity=".8"/>')
nubes = (nube(430, 230, 1.25) + nube(1270, 160, 1.5, .95) + nube(1690, 350, 1.0, .9) + nube(860, 400, .8, .85) + nube(120, 470, .85, .8) + nube(1380, 500, .6, .8))
open(destino + '/fondo-dia.svg', 'w').write(escena(dia, '<circle cx="1560" cy="90" r="420" fill="url(#a)"/>' + nubes, manchas))

random.seed(11)
noche = dict(c1='#070d24', c2='#15265a', c3='#4a6296', n='#8fa5d8', l1='#2b3f66', l2='#1f3350', m1='#1f4a3c', m2='#12322a',
             h1='#2f6a45', h2='#1b4a33', h3='#0b2419', s='#79c98c', o='#04120c', a='#dfe8ff', b=.5)
estrellas = ''.join(f'<circle cx="{random.randint(0,1920)}" cy="{int(560*random.random()**1.4)}" r="{random.choice([1,1,1.3,1.6,2.1])}" opacity="{random.choice([.35,.5,.7,.95])}"/>' for _ in range(150))
luna = ('<circle cx="1490" cy="210" r="330" fill="url(#a)"/><circle cx="1490" cy="210" r="62" fill="#f3f1e2"/>'
        '<g fill="#d8d6c8"><circle cx="1470" cy="192" r="13"/><circle cx="1512" cy="222" r="9"/><circle cx="1484" cy="240" r="7"/><circle cx="1517" cy="184" r="6"/></g>')
nubes_n = nube(380, 300, 1.1, .22) + nube(1180, 380, 1.2, .25) + nube(1740, 440, .9, .25)
open(destino + '/fondo-noche.svg', 'w').write(escena(noche, f'<g fill="#fff">{estrellas}</g>' + luna + nubes_n, manchas.replace('url(#s)"', 'url(#s)" fill-opacity=".45"')))
