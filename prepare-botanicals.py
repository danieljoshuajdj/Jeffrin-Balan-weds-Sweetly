"""Inline our original SVG so native CSS can unfold individual leaves."""
from pathlib import Path
import re

page = Path('index.html')
art = Path('assets/botanical.svg').read_text(encoding='utf-8')
count = 0

def inline(match):
    global count
    count += 1
    prefix = f'bot{count}-'
    css_class = re.search(r'class="([^"]+)"', match.group()).group(1)
    svg = art.replace('<svg ', f'<svg class="{css_class} botanical-art" aria-hidden="true" data-ambient ', 1)
    svg = re.sub(r'id="([^"]+)"', lambda m: f'id="{prefix}{m[1]}"', svg)
    svg = re.sub(r'url\(#([^)]+)\)', lambda m: f'url(#{prefix}{m[1]})', svg)
    svg = re.sub(r'href="#([^"]+)"', lambda m: f'href="#{prefix}{m[1]}"', svg)
    return svg.replace('<use ', '<use class="botanical-leaf" ')

source = page.read_text(encoding='utf-8')
page.write_text(re.sub(r'<img[^>]*src="assets/botanical.svg"[^>]*>', inline, source), encoding='utf-8')
print(f'Inlined {count} botanical compositions')
