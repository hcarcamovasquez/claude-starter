import os
S='stroke-linecap="round" stroke-linejoin="round" fill="none"'
# Cada dibujo va en una caja de 100 x 100, con trazo grueso y sin relleno salvo donde se indica.
G={
 # Un punto entre corchetes: el proyecto dentro del arnés.
 'starter': '<path d="M36 20 H22 V80 H36" {S} stroke="{c}" stroke-width="10"/><path d="M64 20 H78 V80 H64" {S} stroke="{c}" stroke-width="10"/><circle cx="50" cy="50" r="11" fill="{c}"/>',
 # Una rama que sale del tronco y vuelve.
 'git-guide': '<path d="M32 22 V78" {S} stroke="{c}" stroke-width="9"/><path d="M32 40 C32 54 68 46 68 60" {S} stroke="{c}" stroke-width="9"/><circle cx="32" cy="22" r="9" fill="{c}"/><circle cx="32" cy="78" r="9" fill="{c}"/><circle cx="68" cy="62" r="9" fill="{c}"/>',
 # Una caja grande que contiene tres más chicas: varias piezas en un mismo lugar.
 'monorepo-guide': '<rect x="14" y="14" width="72" height="72" rx="10" {S} stroke="{c}" stroke-width="8"/><rect x="28" y="28" width="19" height="19" rx="3" fill="{c}"/><rect x="53" y="28" width="19" height="19" rx="3" fill="{c}"/><rect x="28" y="53" width="44" height="19" rx="3" fill="{c}"/>',
 # Una nube con una red de puntos unidos: piezas repartidas que trabajan juntas.
 'cloudflare-guide': '<path d="M28 72 C14 72 10 54 24 50 C22 34 44 26 52 40 C64 30 84 40 78 56 C92 58 90 72 76 72 Z" {S} stroke="{c}" stroke-width="8"/><circle cx="38" cy="58" r="5" fill="{c}"/><circle cx="52" cy="52" r="5" fill="{c}"/><circle cx="66" cy="60" r="5" fill="{c}"/><path d="M38 58 L52 52 L66 60" {S} stroke="{c}" stroke-width="3"/>',
 # Un círculo y un cuadrado: forma y proporción.
 'design-guide': '<rect x="20" y="38" width="42" height="42" {S} stroke="{c}" stroke-width="9"/><circle cx="62" cy="38" r="20" fill="{c}"/>',
 # Capas apiladas.
 'web-structure': '<path d="M50 18 L84 36 L50 54 L16 36 Z" fill="{c}"/><path d="M16 52 L50 70 L84 52" {S} stroke="{c}" stroke-width="9"/><path d="M16 68 L50 86 L84 68" {S} stroke="{c}" stroke-width="9"/>',
 # Lupa sobre una lista.
 'seo-guide': '<circle cx="44" cy="44" r="22" {S} stroke="{c}" stroke-width="9"/><path d="M61 61 L82 82" {S} stroke="{c}" stroke-width="11"/>',
 # Un medidor con dos de tres partes usadas.
 'usage-band': '<rect x="12" y="34" width="76" height="32" rx="6" {S} stroke="{c}" stroke-width="7"/><rect x="21" y="43" width="14" height="14" fill="{c}"/><rect x="39" y="43" width="14" height="14" fill="{c}"/><rect x="57" y="43" width="14" height="14" fill="{c}" opacity="0.35"/>',
 # La barra de los comandos.
 'harness-commands': '<path d="M64 18 L36 82" {S} stroke="{c}" stroke-width="13"/>',
 # Una campana.
 'work-sounds': '<path d="M26 68 C32 62 32 54 32 46 C32 34 40 26 50 26 C60 26 68 34 68 46 C68 54 68 62 74 68 Z" fill="{c}"/><path d="M43 78 C45 84 55 84 57 78" {S} stroke="{c}" stroke-width="8"/><path d="M50 26 V18" {S} stroke="{c}" stroke-width="8"/>',
 # Comillas: las palabras.
 'working-words': '<path d="M20 60 C20 42 28 32 42 28 L44 36 C36 40 34 46 34 50 H44 V72 H20 Z" fill="{c}"/><path d="M56 60 C56 42 64 32 78 28 L80 36 C72 40 70 46 70 50 H80 V72 H56 Z" fill="{c}"/>',
}
COLORS={'starter':'#17494d','monorepo-guide':'#5b4a7a','cloudflare-guide':'#3d5a6c','git-guide':'#7a2e3a','design-guide':'#c98a1b','web-structure':'#2f5d8a','seo-guide':'#4a7a3a','usage-band':'#6b5b3e','harness-commands':'#2b2b33','work-sounds':'#b0456b','working-words':'#d52b1e'}
def svg(name, direction):
    if direction=='a':
        bg, fg = COLORS[name], '#f6f3ee'
    else:
        bg, fg = '#e9edf0', '#14213d'
    g=G[name].replace('{S}',S).replace('{c}',fg)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="1024" height="1024"><rect width="100" height="100" fill="{bg}"/><g transform="translate(50 50) scale(0.82) translate(-50 -50)">{g}</g></svg>'
for d in 'ab':
    for n in G:
        open(f'{d}/{n}.svg','w').write(svg(n,d))
        open(f'{d}/{n}.html','w').write(f'<!doctype html><html><body style="margin:0">{svg(n,d)}</body></html>')
    cells=''.join(f'<figure style="margin:0;text-align:center;font:14px sans-serif"><img src="{d}/{n}.svg" width="200" height="200" style="border-radius:28px"><figcaption>{n}</figcaption></figure>' for n in G)
    small=''.join(f'<img src="{d}/{n}.svg" width="40" height="40" style="border-radius:9px">' for n in G)
    open(f'sheet-{d}.html','w').write(f'<!doctype html><html><body style="margin:24px;background:#fff"><div style="display:grid;grid-template-columns:repeat(3,200px);gap:24px">{cells}</div><div style="display:flex;gap:12px;margin-top:24px">{small}</div></body></html>')
