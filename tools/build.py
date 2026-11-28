from pathlib import Path
root=Path(__file__).resolve().parent.parent
css=['legacy','library','annotations','pen-dock','creeds','desktop']
js=['legacy','library','annotations','pen-dock','creeds','desktop','cloud','start']
html=(root/'src'/'shell.html').read_text(encoding='utf-8')
(root/'index.html').write_text(html.replace('<!--WL_STYLE-->',''.join(f'<link rel="stylesheet" href="./src/{x}.css">' for x in css)+'<link rel="manifest" href="./manifest.webmanifest">').replace('<!--WL_SCRIPT-->',''.join(f'<script src="./src/{x}.js"></script>' for x in js)),encoding='utf-8')
