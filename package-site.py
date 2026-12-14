"""Package only the standalone delivery files; leave uploaded originals untouched."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

files = [Path(name) for name in ['index.html', 'styles.css', 'script.js', 'data.js', 'README.md', 'ASSET-SOURCES.md', 'VALIDATION.md', 'server.mjs', 'package.json']]
files += [p for p in Path('assets').iterdir() if p.is_file() and p.suffix != '.ttf']
with ZipFile('watercolor-love-story.zip', 'w', ZIP_DEFLATED) as archive:
    for file in files:
        archive.write(file, str(file).replace('\\', '/'))
print(f'Packaged {len(files)} files; {Path("watercolor-love-story.zip").stat().st_size / 1024 / 1024:.2f} MiB compressed')
