from pathlib import Path
import json
import re
import struct
import zlib
root=Path(__file__).resolve().parents[1]
manifest=json.loads((root/'manifest.webmanifest').read_text(encoding='utf-8'))
index=(root/'index.html').read_text(encoding='utf-8')
for path in re.findall(r'(?:href|src)="(\./[^"]+)"',index):
    assert (root/path).is_file(), path
for icon in manifest['icons']:
    data=(root/icon['src']).read_bytes()
    assert data[:8]==b'\x89PNG\r\n\x1a\n'
    pos=8
    while pos<len(data):
        length=struct.unpack('>I',data[pos:pos+4])[0]
        chunk=data[pos+4:pos+8+length]
        expected=struct.unpack('>I',data[pos+8+length:pos+12+length])[0]
        assert zlib.crc32(chunk)==expected, icon['src']
        pos+=12+length
    assert '%dx%d'%struct.unpack('>II',data[16:24])==icon['sizes']
sw=(root/'sw.js').read_text(encoding='utf-8')
for path in re.findall(r"'(\./[^']*)'",sw.split('];',1)[0]):
    assert (root/path).exists(), path
assert (root/'LICENSE.txt').is_file()
print('PWA asset integrity: OK')
from ast import literal_eval
shell=literal_eval(re.search(r'const SHELL=(\[.*?\]);',sw).group(1))
refs=set(re.findall(r'(?:src|href)="(\./[^"]+)"',index))
assert refs|{icon['src'] for icon in manifest['icons']} <= set(shell)
assert {'./','./index.html'}<=set(shell)
assert manifest['scope']=='./' and manifest['start_url'] in shell
