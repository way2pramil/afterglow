"""Checks the repo in a second or two: python tests/check.py"""
import json, pathlib, re, shutil, subprocess, sys

root = pathlib.Path(__file__).resolve().parent.parent
skill, bad = root / 'skills/afterglow', []
read = lambda p: p.read_text(encoding='utf-8')

text = read(skill / 'SKILL.md')
head = re.match(r'---\nname: (\S+)\ndescription: >\n(.*?)\n---\n', text, re.S)
if not head: bad.append('SKILL.md: the header is missing or has changed shape')
else:
    if head[1] != skill.name: bad.append(f'SKILL.md: the name is {head[1]}, the folder is {skill.name}')
    size = len(' '.join(head[2].split()))
    if size > 1024: bad.append(f'SKILL.md: the description has {size} letters, the limit is 1024')
if len(text.splitlines()) > 500: bad.append('SKILL.md: more than 500 lines')

for md in [*skill.glob('SKILL.md'), *skill.glob('references/*.md')]:
    for name in re.findall(r'`((?:references/|scripts/)?[\w-]+\.(?:md|js))`', read(md)):
        if name in ('DESIGN.md', 'stress_page.js', 'audit_page.js'): name = name if name == 'DESIGN.md' else 'scripts/' + name
        if name != 'DESIGN.md' and not (skill / name).exists() and not (skill / 'references' / name).exists(): bad.append(f'{md.name}: points to {name}, which does not exist')
for md in root.rglob('*.md'):
    for link in re.findall(r'\]\((?!https?:|#|mailto:)([^)\s]+)\)', read(md)):
        if not (md.parent / link.split('#')[0]).exists(): bad.append(f'{md.relative_to(root)}: broken link {link}')

versions = {json.loads(read(root / '.claude-plugin/plugin.json'))['version'], json.loads(read(root / '.claude-plugin/marketplace.json'))['plugins'][0]['version'], re.search(r'^## ([\d.]+)', read(root / 'CHANGELOG.md'), re.M)[1]}
if len(versions) > 1: bad.append(f'Versions differ: {sorted(versions)}')

for build in root.glob('examples/*/src/build.py'):
    page = build.parent.parent / 'index.html'; before = read(page)
    subprocess.run([sys.executable, str(build)], check=True, stdout=subprocess.DEVNULL)
    if read(page) != before: bad.append(f'{page.relative_to(root)}: does not match its source. It is rebuilt now, commit it')

if shutil.which('node'):
    for js in skill.glob('scripts/*.js'):
        r = subprocess.run(['node', '--check', str(js)], capture_output=True, text=True)
        if r.returncode: bad.append(f'{js.name}: {r.stderr.splitlines()[-1] if r.stderr else "does not parse"}')
else: print('node is not installed, so the scripts were not checked')

print('\n'.join('FAIL ' + b for b in bad) or 'All good')
sys.exit(bool(bad))
