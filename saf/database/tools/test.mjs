// Run from any directory. Exercise the exported application with a small DOM stand-in.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const data=html.split('id="data" type="application/json">')[1].split('</script>')[0];
const code=html.split('<script>')[1].split('</script>')[0];
function start(query){
 const nodes=new Map();
 let download;
 function element(id){
  const n={id,children:[],textContent:'',value:'',checked:false,style:{},parentElement:{scrollTo(){}},
   setAttribute(k,v){this[k]=v},appendChild(o){this.children.push(o)},remove(){},click(){this.onclick?.()},
   querySelectorAll(){return this.children.filter(n=>n.control)},
   set innerHTML(html){
    this._html=html;
    const drop=e=>{nodes.delete(e.id);e.children.forEach(drop)};
    this.children.forEach(drop);this.children=[];
    const tags=/<(select|input|button|table|span|div|output)\b[^>]*\bid="([^"]+)"[^>]*>/g;
    for(const m of html.matchAll(tags)){
     const child=element(m[2]);
     child.control=['select','input'].includes(m[1]);
     if(m[1]==='select'){
      const opts=[...html.slice(m.index).split('</select>')[0].matchAll(/value="([^"]*)"([^>]*)>/g)];
      child.value=(opts.find(z=>z[2].includes('selected'))??opts[0])[1]
     }else child.value=m[0].match(/value="([^"]*)"/)?.[1]??'';
     child.checked=m[0].includes('checked');
     this.children.push(child);nodes.set(m[2],child)
    }
   },get innerHTML(){return this._html}
  };return n
 }
 for(const id of ['data','title','back','strap','en','zh','download','views','markets','panel','db','footer'])nodes.set(id,element(id));
 const el=k=>nodes.get(k);
 el('data').textContent=data;
 const ctx=vm.createContext({document:{getElementById:el,createElement:element,body:element('body'),documentElement:{}},
 location:{search:query,protocol:'https:'},history:{replaceState(){}},URLSearchParams,URL:{createObjectURL:x=>{download=x},revokeObjectURL(){}},Blob,setTimeout:()=>{}});
 vm.runInContext(code,ctx);
 const test=(key,what)=>assert.ok(el(key).innerHTML.includes(what),key+' missing '+what);
 const set=(id,x)=>{el(id).value=String(x);if(el(id).onchange)el(id).onchange();else if(el(id).oninput)el(id).oninput();else el('panel').oninput()};
 return {el,test,set,download:()=>download,eval:s=>vm.runInContext(s,ctx)}
}
for(const lang of ['en','zh']){
 const page=start('?lang='+lang);
 const {el,test,set}=page;
 const answer=s=>test('ans',s);
 const nav=(id,i)=>el(id).children[i].click();
 answer('40 ');set('split',160);answer('2.00%');set('split',0);answer('160 ');
 nav('markets',1);answer('2.80');set('sold','2026-09-30');answer('0.00');set('asof','e07');answer('2.80');
 set('asof','e08');set('sold','2026-10-01');set('dep','2027-01-01');answer('2.80');set('dep','2026-12-31');answer('0.00');
 set('asof','e09');set('dep','2027-01-01');set('cabin','premium');answer('11.20');set('od','transit');answer('0.00');
 nav('markets',2);answer('0.125%');answer('93.92%');answer('74.74%');answer('10%');
 for(const y of [2028,2029,2030,2031])for(const b of ['total_fuel','obligated_energy']){
  set('year',y);set('basis',b);
  assert(!el('ans').innerHTML.includes('NaN'));
  if(y===2030&&b==='obligated_energy'){answer('0.139%');answer('11.111%')}
 }
 nav('markets',3);set('away',100);answer('0%');set('away',0);answer('2%');
 nav('views',1);assert.equal(page.eval('rows.length'),82);
 set('kind','ended');test('rows','RTFO');assert.equal(page.eval('rows.length'),1);
 set('kind','deferred');nav('markets',2);assert.equal(page.eval('rows.length'),8);
 set('query','cargo');assert.equal(page.eval('rows.length'),4);
 el('export').click();assert.equal((await page.download().text()).split('\r\n').length,5);
 el('clear').click();nav('markets',1);set('query','saf_total_2050');test('rows','85%');test('rows','63%');test('rows','70%');
 set('stage','parliament_position');assert.equal(page.eval('rows.length'),1);
 el('clear').click();nav('markets',3);set('outcome','pending_approval');set('query','ptl_2030');test('rows','0.125%');
 el('clear').click();el('focus').click();assert(page.eval('rows.every(r=>focusTypes.includes(r.change_type))'));
 el('next').click();assert.equal(page.eval('page'),1);el('prev').click();assert.equal(page.eval('page'),0);
 nav('views',2);set('cutoff','2011-06-30');assert.equal(page.eval('rows.length'),0);
 set('cutoff','2021-12-31');assert.equal(page.eval('rows.length'),10);el('reset').click();assert.equal(page.eval('rows.length'),122);
 nav('views',4);assert.equal(page.eval('rows.length'),8);set('entity','operator');el('change').checked=false;el('change').onchange();
 set('query','29980');test('rows','HAINAN AIRLINES');el(lang==='en'?'zh':'en').click();test('rows','HAINAN AIRLINES');
 nav('views',5);set('table','operator_scope');set('query','5800');test('rows','CATHAY PACIFIC');
 set('table','rules');set('query','synthetic');assert.equal(page.eval("rows.filter(r=>r.metric==='synthetic').length"),25);
 el('export').click();assert.equal((await page.download().text()).split('\r\n').length,page.eval('rows.length')+1);
 for(const k of page.eval('Object.keys(D)')){
  set('table',k);set('filter','all');assert.equal(page.eval('rows.length'),page.eval('D[tab].length'));
  while(!el('next').disabled)el('next').click();
  assert(!el('rows').innerHTML.includes('undefined'));
 }
}
const pair=start('?lang=zh&view=changes&market=HK&kind=strengthened');
pair.test('rows','上端');assert.equal(pair.eval('rows.length'),1);
pair.el('en').click();pair.test('rows','upper endpoint');
const deep=start('?lang=zh&view=scope');
assert.equal(deep.el('title').textContent,'全球可持续航空燃料政策数据库');
console.log('Passed both languages, four illustrations, before/after evidence, history, coverage, CSV export and pagination.');
for(const lang of ['en','zh']){
 const p=start('?view=projects&lang='+lang+'&topic=focus');
 const {set,el,test}=p;
 test('rows','Altalto');test('rows','Saltend');test('rows','https://');
 set('topic','supply');assert.equal(p.eval('rows.length'),3);
 set('facility','upstream');assert.equal(p.eval('rows.length'),2);
 set('query','Wastefront');assert.equal(p.eval('rows.length'),1);
 el('export').click();assert.equal((await p.download().text()).split('\r\n').length,2);
 el(lang==='en'?'zh':'en').click();test('rows','Sunderland');
 el('clear').click();assert.equal(p.eval('rows.length'),41);
 while(!el('next').disabled)el('next').click();assert.equal(p.eval('page'),5);
 set('topic','exit');test('rows','GreenSky');assert.equal(p.eval('rows.length'),1);
 set('topic','scale');test('rows','Altalto');el('clear').click();set('query','Craigmore');test('rows','2027');
}
console.log('UK profiles passed: bilingual filters, navigation, deep links, evidence links and CSV.');

for(const lang of ['en','zh']){
 const p=start('?view=funding&lang='+lang);
 assert.equal(p.eval('rows.length'),14);p.test('panel','£34.54m');p.test('rows','gov.uk');
 p.set('query','Altalto');assert.equal(p.eval('rows.length'),1);p.test('rows','14,495,754.73');
 p.el(lang==='en'?'zh':'en').click();p.test('rows','Altalto');
 p.el('export').click();assert.equal((await p.download().text()).split('\r\n').length,2);
 const m=start('?view=data&table=uk_months&lang='+lang);
 assert.equal(m.eval('rows.length'),45);m.test('rows','assets.publishing.service.gov.uk');
}
console.log('UK funding and monthly source links passed.');

for(const lang of ['en','zh']){
 const page=start('?view=funding&lang='+lang);
 page.test('panel','Madison');page.test('panel','BFH AGIG');
 assert.equal((page.el('panel').innerHTML.match(/<details class="corp">/g)||[]).length,6);
 for(const [k,n] of [['uk_finance',6],['uk_filings',30]]){
  const p=start('?view=data&lang='+lang+'&table='+k);
  assert.equal(p.eval('rows.length'),n);p.test('rows',k==='uk_finance'?'Madison':'11691469');
  p.el('export').click();assert.equal((await p.download().text()).split('\r\n').length,n+1);
 }
}
console.log('UK finance evidence passed.');
