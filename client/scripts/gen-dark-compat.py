#!/usr/bin/env python3
"""
Regenerates src/styles/dark-compat.css from the colour classes used in src/.

Run from the project folder after adding hard-coded colour classes to a screen
that has not been moved to the theme tokens yet:

    python3 scripts/gen-dark-compat.py
"""
import re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
CLASS_RE = re.compile(
    r"(?:^|[\"'` ])((?:(?:hover|focus|focus-within|group-hover|active|disabled|placeholder|md|sm|lg|xl|first|last|odd|even|peer-checked|checked):)*"
    r"(?:bg|text|border|border-[tblrxy]|divide|ring|from|to|via|accent|outline|fill|stroke|placeholder|decoration)-"
    r"(?:white|black|slate|gray|stone|zinc|neutral|emerald|green|amber|yellow|rose|red|sky|blue|indigo|violet|purple|orange|teal|cyan|lime|pink|fuchsia|\[#[0-9a-fA-F]{3,8}\])"
    r"(?:-[0-9]{2,3})?(?:/[0-9]+)?)"
)
found = set()
for f in (ROOT / "src").rglob("*.tsx"):
    for line in f.read_text(encoding="utf-8").splitlines():
        found.update(m.group(1) for m in CLASS_RE.finditer(line))
classes = sorted(found)
NEUTRAL={'white','black','slate','gray','stone','zinc','neutral'}
PAL={
'emerald':('#6ee7b7','#34d399','#10b981'),'green':('#86efac','#4ade80','#22c55e'),'amber':('#fcd34d','#fbbf24','#f59e0b'),
'yellow':('#fde047','#facc15','#eab308'),'rose':('#fda4af','#fb7185','#f43f5e'),'red':('#fca5a5','#f87171','#ef4444'),
'sky':('#7dd3fc','#38bdf8','#0ea5e9'),'blue':('#93c5fd','#60a5fa','#3b82f6'),'indigo':('#a5b4fc','#818cf8','#6366f1'),
'violet':('#c4b5fd','#a78bfa','#8b5cf6'),'purple':('#d8b4fe','#c084fc','#a855f7'),'orange':('#fdba74','#fb923c','#f97316'),
'teal':('#5eead4','#2dd4bf','#14b8a6'),'cyan':('#67e8f9','#22d3ee','#06b6d4'),'lime':('#bef264','#a3e635','#84cc16'),
'pink':('#f9a8d4','#f472b6','#ec4899'),'fuchsia':('#f0abfc','#e879f9','#d946ef'),
}
HEX_TEXT={'161938':'#e2e8f0','222754':'#e2e8f0','851010':'#fb7185','7a0e10':'#fb7185','6c0b0b':'#fb7185',
          '657b0c':'#a3c95a','4c5c07':'#a3c95a','d49b14':'#fbbf24','be890d':'#fbbf24','2d5f1e':'#86efac','224817':'#86efac'}
HEX_BASE={'161938':'#6366f1','222754':'#6366f1','851010':'#f43f5e','7a0e10':'#f43f5e','6c0b0b':'#f43f5e',
          '657b0c':'#84cc16','4c5c07':'#84cc16','d49b14':'#f59e0b','be890d':'#f59e0b','2d5f1e':'#22c55e','224817':'#22c55e'}
CARD='#111827'
mix=lambda c,p: f'color-mix(in srgb, {c} {p}%, {CARD})'

def esc(c): return re.sub(r'([:/\[\]#.%])', r'\\\1', c)

def value(prop, fam, shade, op):
    sh=int(shade) if shade else None
    if fam.startswith('['):
        hx=fam[2:-1].lower()
        if prop=='text': return HEX_TEXT.get(hx)
        if prop in('bg',) and op is not None and op<=20: return mix(HEX_BASE.get(hx,'#64748b'),22)
        if prop in('border','ring','divide') : return '#334155' if op is None or op>20 else None
        return None
    if fam in NEUTRAL:
        if prop=='bg':
            if fam=='white': return None if (op is not None and op<=30) else 'var(--c-card)'
            if fam=='black': return None
            return {50:'#162033',100:'var(--c-subtle)',200:'#243044',300:'#334155',400:'#475569',500:'#64748b',600:'#475569',700:'#334155',800:'#1e293b',900:'#334155',950:'#334155'}.get(sh)
        if prop=='text':
            if fam=='white': return None
            if fam=='black': return '#e2e8f0'
            return {950:'#e2e8f0',900:'#e2e8f0',800:'#e2e8f0',700:'#cbd5e1',600:'#b4bfcd',500:'#94a3b8',400:'#7c8799',300:'#5b6678'}.get(sh)
        if prop in('border','divide'):
            if fam=='white': return None if (op is not None and op<=30) else 'var(--c-line)'
            return {50:'var(--c-line)',100:'var(--c-line)',200:'var(--c-line)',300:'#334155',400:'#475569'}.get(sh)
        if prop=='ring': return '#e2e8f0' if sh and sh>=800 else ('#334155' if sh else None)
        if prop in('from','via','to'): return '#162033' if sh and sh<=100 else None
        return None
    if fam not in PAL: return None
    p300,p400,p500=PAL[fam]
    if prop=='bg':
        if op is not None and op<=20 and sh and sh>=400: return mix(p500,22)
        return {50:mix(p500,14),100:mix(p500,20),200:mix(p500,30),300:mix(p500,45)}.get(sh)
    if prop=='text':
        if sh and sh>=600: return p300
        if sh==500: return p400
        return None
    if prop in('border','divide'):
        return {50:mix(p500,25),100:mix(p500,28),200:mix(p500,32),300:mix(p500,45)}.get(sh)
    if prop=='ring': return mix(p500,35) if sh and sh<=200 else None
    if prop in('from','via','to'): return mix(p500,12) if sh and sh<=100 else None
    if prop=='fill': return None
    return None

PSEUDO={'hover':':hover','focus':':focus','focus-within':':focus-within','active':':active'}
rules=[]; skipped=[]
for c in classes:
    parts=c.split(':'); base=parts[-1]; variants=parts[:-1]
    if any(v not in PSEUDO and v!='group-hover' for v in variants): skipped.append(c); continue
    m=re.match(r'^(bg|text|border|divide|ring|from|via|to|fill|placeholder)-(white|black|[a-z]+|\[#[0-9a-fA-F]+\])(?:-(\d{2,3}))?(?:/(\d+))?$',base)
    if not m: skipped.append(c); continue
    prop,fam,shade,op=m.group(1),m.group(2),m.group(3),m.group(4)
    op=int(op) if op else None
    v=value(prop,fam,shade,op)
    if v is None: continue
    pseudo=''.join(PSEUDO.get(x,'') for x in variants)
    cls='.'+esc(c)+':not([class*="dark:"])'+pseudo
    sel=('.dark .group:hover '+cls) if 'group-hover' in variants else '.dark '+cls
    if prop=='bg': decl=f'background-color: {v};'
    elif prop=='text': decl=f'color: {v};'
    elif prop=='border': decl=f'border-color: {v};'
    elif prop=='ring': decl=f'--tw-ring-color: {v};'
    elif prop=='divide': sel=sel+' > :not(:last-child)'; decl=f'border-color: {v};'
    elif prop=='from': decl=f'--tw-gradient-from: {v};'
    elif prop=='via': decl=f'--tw-gradient-via: {v};'
    elif prop=='to': decl=f'--tw-gradient-to: {v};'
    else: continue
    rules.append(f'{sel} {{ {decl} }}')
hdr='''/*
 * Dark mode for screens that still use hard-coded Tailwind colours.
 *
 * GENERATED from the colour classes used in src/ (see scripts/gen-dark-compat.py).
 * When the theme is dark, each light colour class is mapped to a dark
 * equivalent. Elements that set their own `dark:` classes are left alone, so
 * screens moved to the theme tokens (bg-card, text-fg...) are not affected.
 *
 * This file is deliberately outside any @layer so it wins over utilities.
 * As each screen is restyled with the tokens, the rules it relied on
 * become unused and this file can shrink and eventually be deleted.
 */
'''
open(ROOT / 'src' / 'styles' / 'dark-compat.css','w', encoding='utf-8').write(hdr+'\n'.join(rules)+'\n')
print(len(rules),'rules; skipped',skipped)
