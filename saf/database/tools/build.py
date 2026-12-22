"""Rebuild the public snapshot from the bilingual CSVs. Python 3.10+ standard library."""
from datetime import date
from pathlib import Path
import csv, io, json, sqlite3, tempfile, zipfile, re, math
from urllib.parse import urlparse

ROOT=Path(__file__).resolve().parents[1]
META=json.loads((ROOT/'release.json').read_text())
ORDER='sources instruments events rules levy_windows passenger_rates outcomes airport_scope operator_scope'.split()
FK=dict(source_id='sources',instrument_id='instruments',event_id='events')
NUM={'previous_year':'INTEGER','current_year':'INTEGER','year':'INTEGER','year_from':'INTEGER','year_to':'INTEGER','sgd_per_pax':'REAL','value':'REAL','upper_value':'REAL'}
def check(condition,message):
    if not condition: raise ValueError(message)
def read_table(name):
    with (ROOT/'data'/f'{name}.csv').open(encoding='utf-8-sig',newline='') as f:
        reader=csv.DictReader(f)
        cols=reader.fieldnames
        check(len(cols)==len(set(cols)) and all(re.fullmatch('[a-z][a-z0-9_]*',k) for k in cols),name)
        out=[]
        for n,r in enumerate(reader,2):
            loc=f'{name}:{n}'
            check(None not in r and None not in r.values() and r[cols[0]],loc)
            for k,v in r.items():
                if k.endswith('_zh'):
                    en=k[:-3]+'_en' if k!='basis_zh' else 'basis'
                    check(bool(r[en])==bool(v),loc+' missing translation '+k)
                if v and k in NUM:
                    r[k]=(int if NUM[k]=='INTEGER' else float)(v)
                    check(math.isfinite(r[k]),loc)
                elif not v: r[k]=None
                elif k in ('event_date','document_date','known_from','sales_from','departure_from','data_cutoff'):
                    date.fromisoformat(v)
                    if k not in ('sales_from','departure_from'):check(v<=META['as_of'],loc)
                elif k=='url':check(urlparse(v).scheme=='https' and urlparse(v).hostname,loc)
                elif re.match(r'^\s*[+@=-]',v):raise ValueError(loc+' formula-like text')
            if name=='rules':
                check(r['value'] is not None,loc)
                check((r['year_to'] or 9999)>=(r['year_from'] or 0),loc)
                check((r['operator']=='range')==(r['upper_value'] is not None),loc)
                if r['upper_value'] is not None:check(r['value']<=r['upper_value'],loc)
            if name=='levy_windows':check(r['sales_from']<=r['departure_from'],loc)
            out.append(r)
        check(out,name+' has no rows')
        return out
def store(db,name,rows):
    cols=list(rows[0])
    def definition(k):
        a=k+' '+NUM.get(k,'TEXT')
        if k==cols[0]:return a+' PRIMARY KEY NOT NULL'
        if k in FK:return a+' NOT NULL REFERENCES '+FK[k]+'('+k+')'
        return a
    db.execute('CREATE TABLE '+name+' ('+', '.join(map(definition,cols))+')')
    db.executemany('INSERT INTO '+name+' VALUES ('+','.join(['?']*len(cols))+')',[tuple(r.values()) for r in rows])
def changes(data):
    a,b=META['comparison_years']
    result=[]
    for typ,identifier,label in [('airport','icao','icao'),('operator','crco_id','operator_name')]:
        keyed={}
        for r in data[typ+'_scope']:
            if r['year'] in (a,b):
                scope=keyed.setdefault(r[identifier],{})
                check(r['year'] not in scope,identifier+' duplicate')
                scope[r['year']]=r
        for key,pair in sorted(keyed.items()):
            fr,to=pair.get(a,{}),pair.get(b,{})
            result.append(dict(change_id=f'{typ}-{key}-{a}-{b}',market='EU',kind=typ,match_key=key,
                name=(to or fr)[label],previous_year=a,previous_status=fr.get('listing','not_listed'),
                current_year=b,current_status=to.get('listing','not_listed'),
                previous_source=fr.get('source_id'),current_source=to.get('source_id')))
    return result
def validate(db):
    def sql(q):return db.execute(q).fetchall()
    for stmt in (ROOT/'queries.sql').read_text().split(';'):
        if stmt.strip():sql(stmt)
    check(not sql('PRAGMA foreign_key_check') and sql('PRAGMA integrity_check')==[('ok',)],'SQLite integrity')
    check(not sql("SELECT * FROM levy_windows JOIN events USING(event_id) WHERE known_from<>event_date"),'event date mismatch')
    check(not sql("SELECT * FROM outcomes JOIN sources USING(source_id) WHERE data_cutoff>document_date"),'data cutoff')
    for tbl,key in [('operator_scope','crco_id'),('airport_scope','icao'),('levy_windows','traffic')]:
        field='year' if key!='traffic' else 'known_from'
        check(not sql(f'SELECT {key} FROM {tbl} GROUP BY {field},{key} HAVING COUNT(*)>1'),tbl)
    for yr in range(2028,2032):
        for basis in ('obligated_energy','total_fuel'):
            for ver in ('proposal','base'):
                rows=db.execute("SELECT metric,value FROM rules WHERE instrument_id='UK-M' AND year_from=? AND basis=? AND version=?",(yr,basis,ver)).fetchall()
                values=dict(rows)
                check(len(rows)==3 and abs(values['total']-values['main']-values['ptl'])<.00101,'UK rounded sum')
    check(not sql("SELECT rate_id FROM passenger_rates WHERE sgd_per_pax<=0"),'Passenger rate')
def to_csv(rows):
    out=io.StringIO()
    w=csv.DictWriter(out,fieldnames=rows[0],lineterminator='\n')
    w.writeheader()
    w.writerows(rows)
    return out.getvalue()
def pack(data,db_path):
    payload={name:[list(rows[0])]+[list(r.values()) for r in rows] for name,rows in data.items()}
    text=(ROOT/'web/page.html').read_text()
    for key,value in [('STYLE',(ROOT/'web/style.css').read_text()),('APP',(ROOT/'web/app.js').read_text()),('DATA',json.dumps([META,payload],ensure_ascii=False,separators=(',',':')).replace('<','\\u003c'))]:
        check(text.count('@@'+key+'@@')==1,key)
        text=text.replace('@@'+key+'@@',value)
    (ROOT/'index.html').write_text(text,encoding='utf-8')
    with zipfile.ZipFile(ROOT/'saf-data.zip','w') as z:
        def add(name,value):
            info=zipfile.ZipInfo(name)
            z.writestr(info,value,compress_type=zipfile.ZIP_DEFLATED)
        for t,rows in data.items():
            add('data/'+t+'.csv',('\ufeff'+to_csv(rows)).encode())
        for p in ['README.md','queries.sql','release.json','index.html']:add(p,(ROOT/p).read_bytes())
        add('saf.sqlite',db_path.read_bytes())
def main():
    data={name:read_table(name) for name in ORDER}
    data['list_changes']=changes(data)
    with tempfile.TemporaryDirectory() as tmp:
        path=Path(tmp)/'saf.sqlite'
        db=sqlite3.connect(path)
        db.execute('PRAGMA foreign_keys=ON')
        for name,rows in data.items():
            store(db,name,rows)
            check(db.execute('SELECT * FROM '+name+' ORDER BY rowid').fetchall()==[tuple(r.values()) for r in rows],name+' SQLite round trip')
        db.executescript("""
        CREATE INDEX rule_period ON rules(instrument_id, year_from, year_to, metric);
        CREATE VIEW reported AS SELECT i.market,o.*,s.document_date,s.url FROM outcomes o JOIN instruments i USING(instrument_id) JOIN sources s ON o.source_id=s.source_id;
        CREATE VIEW schedule AS SELECT i.market,r.*,s.document_date,s.url FROM rules r JOIN instruments i USING(instrument_id) JOIN sources s ON r.source_id=s.source_id;
        """)
        db.commit()
        validate(db)
        db.close()
        pack(data,path)
    print({k:len(v) for k,v in data.items()})
if __name__=='__main__':main()
