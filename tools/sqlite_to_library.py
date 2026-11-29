#!/usr/bin/env python3
"""Read-only SQLite -> Sola Scriptura JSON. The SQL query explicitly maps the old schema.
Required aliases: work_id, work_title, chapter_id, chapter_title, section_id, section_text.
Optional: section_title, refs (JSON array or semicolon-delimited), kind, year, language, license, source.
The order of the query defines reading order. Use ORDER BY in the supplied SQL.
"""
import argparse,json,sqlite3
from pathlib import Path
from collections import OrderedDict

def convert(db, query):
    con=sqlite3.connect(Path(db).resolve().as_uri()+'?mode=ro',uri=True)
    con.row_factory=sqlite3.Row
    try:
        con.execute('PRAGMA query_only=ON')
        rows=con.execute(query)
        required={'work_id','work_title','chapter_id','chapter_title','section_id','section_text'}
        missing=required-{x[0] for x in rows.description or []}
        if missing: raise ValueError('Fehlende SQL-Aliasse: '+', '.join(sorted(missing)))
        works=OrderedDict(); chapters={}; seen=set()
        for r in rows:
            r=dict(r); val=lambda k,d='': str(r[k]) if r.get(k) is not None else d
            wi,ci,si=map(val,('work_id','chapter_id','section_id'))
            if not all((wi,ci,si,val('work_title'),val('section_text').strip())): raise ValueError('Leere ID, Titel oder Text')
            key=wi,ci,si
            if key in seen: raise ValueError('Doppelter Abschnitt: '+str(key))
            seen.add(key)
            if wi not in works: works[wi]={'id':wi,'title':val('work_title'),'kind':val('kind','Theologisches Werk'),'year':val('year'),'language':val('language','de'),'license':val('license','Ungeklärt · nur lokal verwenden'),'source':val('source'),'chapters':[]}
            if (wi,ci) not in chapters:
                c={'id':ci,'title':val('chapter_title'),'sections':[]};chapters[wi,ci]=c;works[wi]['chapters'].append(c)
            refs=val('refs')
            if refs.startswith('['): refs=json.loads(refs)
            else: refs=[r.strip() for r in refs.split(';') if r.strip()]
            if not isinstance(refs,list): raise ValueError('refs muss ein Array sein')
            chapters[wi,ci]['sections'].append({'id':si,'title':val('section_title'),'text':val('section_text'),'refs':refs})
        if not works: raise ValueError('Keine Abschnitte gefunden')
        return {'schema':1,'works':list(works.values())}
    finally: con.close()

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('database');p.add_argument('--query-file',required=True);p.add_argument('--output',required=True);a=p.parse_args()
    result=convert(a.database,Path(a.query_file).read_text(encoding='utf-8'));Path(a.output).write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8');print(len(result['works']),'Werke exportiert')
