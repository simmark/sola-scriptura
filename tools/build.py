from pathlib import Path
root=Path(__file__).resolve().parent.parent
css=['legacy','library','annotations','pen-dock','creeds','desktop','study','inductive']
js=['legacy','library','annotations','pen-dock','creeds','desktop','cloud','reader-tools','site-works','personal-store','collection','study-data','study-ink','verse-focus','study-references','study-export','inductive-data','inductive-symbols','inductive-workspace','start']
html=(root/'src'/'shell.html').read_text(encoding='utf-8')
(root/'index.html').write_text(html.replace('<!--WL_STYLE-->',''.join(f'<link rel="stylesheet" href="./src/{x}.css">' for x in css)+'<link rel="manifest" href="./manifest.webmanifest">').replace('<!--WL_SCRIPT-->',''.join(f'<script src="./src/{x}.js"></script>' for x in js)),encoding='utf-8')

import argparse
parser=argparse.ArgumentParser()
parser.add_argument('--standalone',type=Path)
args=parser.parse_args()
if args.standalone:
    def inline(ext,names):
        return '\n'.join((root/'src'/f'{name}.{ext}').read_text(encoding='utf-8') for name in names)
    output=html.replace('<html lang="de">','<html lang="de" data-standalone>').replace('<!--WL_STYLE-->','<style>'+inline('css',css)+'</style>').replace('<!--WL_SCRIPT-->','<script>'+inline('js',js)+'</script>')
    args.standalone.write_text(output,encoding='utf-8')
