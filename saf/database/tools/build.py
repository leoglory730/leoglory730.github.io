"""Rebuild the public snapshot from the bilingual CSVs. Python 3.10+ standard library."""
from datetime import date
from pathlib import Path
import calendar, csv, io, json, sqlite3, tempfile, zipfile, re, math
from urllib.parse import urlparse

ROOT=Path(__file__).resolve().parents[1]
META=json.loads((ROOT/'release.json').read_text())
ORDER='sources instruments events policy_changes rules levy_windows passenger_rates outcomes airport_scope operator_scope uk_projects uk_evidence uk_links uk_funding uk_months uk_finance uk_filings'.split()
FK=dict(funding_key='uk_funding',project_key='uk_projects',evidence_id='uk_evidence',source_id='sources',instrument_id='instruments',event_id='events')
NUM={'announced_gbp':'INTEGER','traced_gbp':'REAL','gap_gbp':'REAL','entries':'INTEGER','call_no':'INTEGER','before_value':'REAL','after_value':'REAL','previous_year':'INTEGER','current_year':'INTEGER','year':'INTEGER','year_from':'INTEGER','year_to':'INTEGER','sgd_per_pax':'REAL','value':'REAL','upper_value':'REAL'}
def check(condition,message):
    if not condition: raise ValueError(message)
def end_date(v):
    # For chronology only, never turn a period into an invented observation date.
    if re.fullmatch(r'[0-9]{4}',v):return date(int(v),12,31).isoformat()
    if re.fullmatch(r'[0-9]{4}-[0-9]{2}',v):
        return v+'-'+str(calendar.monthrange(*map(int,v.split('-')))[1])
    return date.fromisoformat(v).isoformat()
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
                elif k in ('event_date','document_date','prior_date','source_date'):
                    check(end_date(v)<=META['as_of'],loc)
                elif k in ('before_date','after_date'):
                    date.fromisoformat(v)
                elif k in ('known_from','sales_from','departure_from','data_cutoff'):
                    date.fromisoformat(v)
                    if k not in ('sales_from','departure_from'):check(v<=META['as_of'],loc)
                elif k in ('url','publication_url','asset_url','registry'):check(urlparse(v).scheme=='https' and urlparse(v).hostname,loc)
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
        if k=='prior_event_id':return a+' NOT NULL REFERENCES events(event_id)'
        if k=='prior_source':return a+' NOT NULL REFERENCES sources(source_id)'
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
    check(not sql("""SELECT p.change_id FROM policy_changes p
        JOIN events a ON a.event_id=p.prior_event_id JOIN events b ON b.event_id=p.event_id
        JOIN instruments i ON i.instrument_id=a.instrument_id
        JOIN sources s ON s.source_id=p.prior_source JOIN sources t ON t.source_id=p.source_id
        WHERE a.event_date<>p.prior_date OR b.event_date<>p.event_date OR p.prior_date>p.event_date
        OR p.instrument_id<>b.instrument_id OR p.market<>i.market OR p.market<>s.market OR p.market<>t.market
        OR p.decision_group IS NULL OR p.prior_locator IS NULL OR p.locator IS NULL
        OR p.topic_en IS NULL OR p.before_en IS NULL OR p.after_en IS NULL OR p.interpretation_en IS NULL
        OR (before_date IS NULL)<>(after_date IS NULL) OR (before_value IS NULL)<>(after_value IS NULL)
        OR (before_date IS NOT NULL)<>(unit IS 'date') OR (before_value IS NOT NULL)<>(unit IS NOT NULL AND unit<>'date')
        OR (change_type='deferred' AND (before_date>=after_date OR before_value>=after_value))
        OR (change_type='unchanged' AND before_value<>after_value)
        OR (change_type='ended' AND prior_stage<>'in_force')"""),'Change pair, scope or status mismatch')
    check(not sql("""SELECT 1 FROM events JOIN instruments USING(instrument_id)
        JOIN sources ON sources.source_id=events.source_id WHERE instruments.market<>sources.market"""),'Source market')
    for k,stage,metric,v,w in sql("""SELECT change_id,prior_stage,metric,before_value,after_value
        FROM policy_changes WHERE market='EU' AND unit='pct' AND before_value IS NOT NULL"""):
        name,year=metric.rsplit('_',1)
        versions=('EP2022' if stage=='parliament_position' else 'COM(2021)561','2023/2405')
        values=dict(db.execute("SELECT version,value FROM rules WHERE instrument_id='EU-S' AND metric=? AND year_from=? AND operator='annual_min'",(name,year)))
        check([values[ver] for ver in versions]==[v,w],k)
    for k,city,rate in sql("SELECT change_id,substr(metric,6),after_value FROM policy_changes WHERE unit='sgd_per_pax'"):
        check(db.execute("SELECT sgd_per_pax FROM passenger_rates WHERE lower(example_en)=? AND cabin='economy'",(city,)).fetchall()==[(rate,)],k)
    check(not sql("""SELECT p.change_id FROM policy_changes p JOIN instruments i USING(instrument_id)
        WHERE p.market<>i.market OR (p.change_type='not_retained' AND p.prior_stage NOT IN ('parliament_position','council_position'))
        OR p.status IS NULL OR p.prior_stage IS NULL OR p.change_type IS NULL"""),'Change baseline or market')
    for key,metric,old,new in sql("SELECT change_id,metric,before_value,after_value FROM policy_changes WHERE status='pending_approval' AND unit='pct'"):
        name,year=metric.rsplit('_',1)
        basis='main_obligation' if name=='hefa_cap' else 'total_fuel'
        values=dict(db.execute("SELECT version,value FROM rules WHERE instrument_id='UK-M' AND metric=? AND year_from=? AND basis=?",(name,year,basis)))
        check(values.get('base')==old and values.get('proposal')==new,key)
    for k,m,a,b,v,w in sql("SELECT change_id,metric,prior_event_id,event_id,before_date,after_date FROM policy_changes WHERE market='SG' AND unit='date'"):
        traffic,field=m.split('_',1)
        field=field.rsplit('_',1)[0]
        check(field in ('sales_from','departure_from'),k)
        dates=dict(db.execute('SELECT event_id,'+field+' FROM levy_windows WHERE traffic=?',(traffic,)))
        check([dates[a],dates[b]]==[v,w],k)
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
    months={r['month'] for r in data['uk_months']}
    funding=data['uk_funding']
    check(len(funding)==14 and len({r['project_key'] for r in funding})==13,'UK windows')
    keys=lambda rows:{(r['funding_key'],r['project_key'],r['project_name']) for r in rows}
    six=sorted(funding,key=lambda r:-r['gap_gbp'])[:6]
    check(len(data['uk_finance'])==6 and keys(six)==keys(data['uk_finance'])==keys(data['uk_filings']),'UK corporate linkage')
    check(all(r['locator'] and r['url'] and (not r['company_no'] or re.fullmatch('[0-9]{8}',r['company_no'])) for r in data['uk_filings']),'UK evidence')
    check(sum(round(100*r['gap_gbp']) for r in six)==3450486812,'UK six')
    for r in funding:
        check(set(r['periods'].split())<=months and r['first_spend']<=r['last_spend']<=META['as_of'],r['funding_key'])
        check(r['announced_gbp']*100==round(100*r['traced_gbp'])+round(100*r['gap_gbp']),r['funding_key'])
    check([sum(round(100*r[k]) for r in funding) for k in ('announced_gbp','traced_gbp','gap_gbp','entries')]==[13526905200,10072550796,3454354404,8000],'UK gross reconciliation')
    refs={(r['project_key'],r['evidence_id']) for r in data['uk_links']}
    expected={(r['project_key'],k) for r in data['uk_projects'] for k in r['evidence_keys'].split()}
    check(len(refs)==len(data['uk_links']) and refs==expected,'UK project evidence links')
    check({k for _,k in refs}=={r['evidence_id'] for r in data['uk_evidence']},'unlinked UK sources')
    check(all(r['summary_zh'] and r['summary_en'] for r in data['uk_projects']),'UK profiles')
    times=[end_date(e['event_date']) for e in data['events']]
    check(times==sorted(times),'Events must be chronological')
    data['list_changes']=changes(data)
    with tempfile.TemporaryDirectory() as tmp:
        path=Path(tmp)/'saf.sqlite'
        db=sqlite3.connect(path)
        db.execute('PRAGMA foreign_keys=ON')
        for name,rows in data.items():
            store(db,name,rows)
            check(db.execute('SELECT * FROM '+name+' ORDER BY rowid').fetchall()==[tuple(r.values()) for r in rows],name+' SQLite round trip')
        db.executescript("""
        CREATE VIEW uk_project_evidence AS SELECT p.project_key,p.project_name,e.* FROM uk_projects p JOIN uk_links l USING(project_key) JOIN uk_evidence e USING(evidence_id);
        CREATE INDEX history_group ON policy_changes(market, decision_group, change_type);
        CREATE VIEW evidence_pairs AS
          SELECT p.*, a.document_date AS prior_document_date,b.document_date AS document_date,
                 a.url AS prior_url,b.url AS url, round(p.after_value-p.before_value,6) AS value_change,
                 CAST(julianday(p.after_date)-julianday(p.before_date) AS INTEGER) AS days_shifted
          FROM policy_changes p JOIN sources a ON p.prior_source=a.source_id
          JOIN sources b ON p.source_id=b.source_id;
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
