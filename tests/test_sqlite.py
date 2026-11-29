from tempfile import TemporaryDirectory
import sqlite3,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from sqlite_to_library import convert
with TemporaryDirectory() as tmp:
    path=Path(tmp)/'example.sqlite'
    with sqlite3.connect(path) as db:
        db.execute('create table sample (body text)')
        db.execute("insert into sample values ('Eigener Text')")
    query="select 'a' work_id,'Werk' work_title,'1' chapter_id,'Kapitel' chapter_title,'s' section_id,body section_text from sample"
    assert convert(path,query)['works'][0]['chapters'][0]['sections'][0]['text']=='Eigener Text'
    try:convert(path,query+' union all '+query)
    except ValueError as e:assert 'Doppelter' in str(e)
    else:raise AssertionError('Doppelte Abschnitt-ID angenommen')
print('PASS: read-only SQLite conversion, duplicate-section rejection.')
