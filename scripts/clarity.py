"""Add clarity.js to every page. Run last, after any script that rebuilds pages; safe to run again."""
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TAG = '<script src="/clarity.js" defer></script>'

added = 0
pages = subprocess.run(['git', 'ls-files', '*.html'], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split('\n')
for name in filter(None, pages):
    path = ROOT / name
    raw = path.read_bytes()
    if TAG.encode() in raw or b'</head>' not in raw or name.startswith(('portfolio/', 'qa/')):
        continue
    path.write_bytes(raw.replace(b'</head>', TAG.encode() + b'</head>', 1))
    added += 1
print('clarity tag added to', added, 'pages')
