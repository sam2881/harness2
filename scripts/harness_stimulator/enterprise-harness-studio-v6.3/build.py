"""Build the single-file offline Studio: dist/index.html.

    python build.py            build
    python build.py --check    build, then syntax-check every module with Node (if installed)

Inputs: src/ (modules in MODULES order), harness/architecture.json, projects/*.yaml, vendor/js-yaml.
The output has no external dependencies and runs from file://.
"""
import hashlib
import json
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent
VERSION = (ROOT / 'VERSION').read_text(encoding='utf-8').strip()

# Load order matters: each module may only use modules listed before it.
MODULES = [
    # domain: manifest contract, controls, release registry, engine, batch simulation
    'core/contract', 'core/control-engine', 'core/artifact-registry', 'core/pattern-registry', 'core/engine', 'core/simulate',
    # harness model and project binding
    'harness/model', 'harness/binding',
    # rendering
    'render/theme', 'render/layout', 'render/diagram', 'render/sequence',
    # exports
    'export/drawio', 'export/markdown', 'export/extended', 'export/pack',
    # UI: view rules, trace player, trace tools, Studio core, shared lens UI, screens, boot
    'ui/view-controls', 'ui/player', 'ui/trace-tools',
    'ui/studio', 'ui/lens', 'ui/views/overview', 'ui/views/harness', 'ui/views/projects',
    'ui/views/simulator', 'ui/views/governance', 'ui/views/exports', 'ui/views/help', 'ui/boot',
]
PROJECTS = ['loan-documents', 'estate-documents']   # built-in example projects (order = display order)


def literal(value):
    return json.dumps(value, ensure_ascii=True, separators=(',', ':')).replace('<', '\\u003c')


def read(path):
    return path.read_text(encoding='utf-8')


def build():
    src = ROOT / 'src'
    missing = [m for m in MODULES if not (src / f'{m}.js').exists()]
    if missing:
        sys.exit(f'Missing modules: {", ".join(missing)}')
    modules = '\n'.join(f'/* ---- {m}.js ---- */\n' + read(src / f'{m}.js') for m in MODULES)
    data = {'architecture': json.loads(read(ROOT / 'harness/architecture.json')),
            'projects': {p: read(ROOT / 'projects' / f'{p}.yaml') for p in PROJECTS}}
    digest = hashlib.sha256((modules + literal(data)).encode('utf-8')).hexdigest()[:12]
    data['build'] = {'version': VERSION, 'digest': digest,
                     'built': datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')}
    parts = {'STYLES': read(src / 'ui/styles.css'), 'VENDOR': read(ROOT / 'vendor/js-yaml.min.js'),
             'DATA': literal(data), 'MODULES': modules}
    html = read(src / 'ui/shell.html').replace('__VERSION__', VERSION)
    for key, value in parts.items():
        marker = f'/*__{key}__*/'
        assert marker in html, marker
        html = html.replace(marker, value.replace('</script', '<\\/script'), 1)
    out = ROOT / 'dist' / 'index.html'
    out.parent.mkdir(exist_ok=True)
    out.write_text(html, encoding='utf-8')
    return out, digest


def check():
    node = shutil.which('node')
    if not node:
        print('Node not found: syntax check skipped')
        return
    for m in MODULES:
        subprocess.run([node, '--check', str(ROOT / 'src' / f'{m}.js')], check=True)
    print(f'Syntax OK: {len(MODULES)} modules')


if __name__ == '__main__':
    path, digest = build()
    print(f'{path}  v{VERSION}  build {digest}')
    if '--check' in sys.argv:
        check()
