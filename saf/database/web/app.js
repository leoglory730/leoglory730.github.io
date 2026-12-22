'use strict';
const $=id=>document.getElementById(id);
const [meta,packed]=JSON.parse($('data').textContent);
const D={};
for(const [k,[keys,...rows]] of Object.entries(packed))D[k]=rows.map(r=>Object.fromEntries(keys.map((f,i)=>[f,r[i]])));
const by=(table,col)=>Object.fromEntries(D[table].map(r=>[r[col],r]));
const sources=by('sources','source_id'), inst=by('instruments','instrument_id'), events=by('events','event_id');
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const get=id=>$(id).value;
const param=new URLSearchParams(location.search);
const pick=(key,choices,fallback)=>choices.includes(param.get(key))?param.get(key):fallback;
let lang=pick('lang',['en','zh'],'en');
let view=pick('view',['lab','changes','history','scope','projects','data','funding'],'lab');
let market=pick('market',['EU','SG','UK','HK','all'],view==='lab'?'EU':'all');
if(view==='lab'&&market==='all')market='EU';
const t=(a,b)=>lang==='en'?a:b;
const field=(r,k)=>r[k+'_'+lang]??r[k]??'';
const countries=()=>({all:t('All markets','全部辖区'),EU:t('European Union','欧盟'),SG:t('Singapore','新加坡'),UK:t('United Kingdom','英国'),HK:t('Hong Kong','中国香港')});
const tables=()=>({
 uk_finance:t('UK company evidence','英国企业财务'),uk_filings:t('UK company sources','英国企业资料来源'),
 uk_months:t('UK spending files','英国月度支出表'),uk_funding:t('UK funding','英国资助'),
 uk_projects:t('UK project profiles','英国项目档案'),uk_evidence:t('UK project sources','英国项目来源'),uk_links:t('UK project citations','项目与来源对应'),
 policy_changes:t('Policy changes','政策变更'),rules:t('Policy rules','规则参数'),events:t('Policy events','政策事件'),instruments:t('Instruments','政策工具'),
 outcomes:t('Reported outcomes','实施结果'),airport_scope:t('Airport lists','机场年度名录'),operator_scope:t('Operator lists','运营人年度名录'),
 list_changes:t('List comparison','名录变化'),levy_windows:t('Levy dates','客货征费窗口'),passenger_rates:t('Passenger rates','旅客费率'),sources:t('Sources','原始文件')
});
const rowMarket=r=>r.market||inst[r.instrument_id]?.market||sources[r.source_id]?.market;
function src(id,name){
 const s=sources[id];
 return s?'<a target="_blank" rel="noopener noreferrer" title="'+esc(field(s,'title'))+'" href="'+esc(s.url)+'">'+esc(name||id)+' ↗</a>':'—';
}
const opts=(a,v)=>a.map(([k,label])=>'<option value="'+esc(k)+'" '+(k==v?'selected':'')+'>'+esc(label)+'</option>').join('');
const sel=(id,title,options,v)=>'<label>'+title+'<select id="'+id+'">'+opts(options,v)+'</select></label>';
const refs=list=>'<div class="refs">'+list.map(x=>src(...x)).join('')+'</div>';
const stat=a=>'<div class="stats">'+a.map(([n,x])=>'<div><b>'+n+'</b><small>'+x+'</small></div>').join('')+'</div>';
const result=(h,body)=>'<div class="result"><b>'+h+'</b>'+body+'</div>';
const bar=(label,x,scale,unit,alt=false)=>'<div class="barrow"><span>'+label+'</span><div class="track"><i class="'+(alt?'alt':'')+'" style="width:'+Math.min(100,x/scale*100)+'%"></i></div><strong>'+unit+'</strong></div>';
const cap=(a,b,lab=false)=>'<div class="line"><span class="over">'+a+'</span><span class="tag '+(lab?'amber':'')+'">'+b+'</span></div>';
const hint=a=>'<p class="hint">'+a+'</p>';
const range=(id,label,a,b,x,step)=>'<label>'+label+'　<output id="'+id+'Out"></output><input type="range" min="'+a+'" max="'+b+'" value="'+x+'" step="'+step+'" id="'+id+'"></label>';
const state={};
function pair(label,headline,stats,body,links,mode,question,inputs,fn){
 $('panel').innerHTML='<div class="grid"><article class="card">'+cap(t('Policy record','政策事实'),label)+'<h2>'+headline+'</h2>'+stat(stats)+body+refs(links)+'</article><article class="card lab">'+cap(t('Explore','规则演示'),mode,true)+'<h2>'+question+'</h2>'+inputs+'<div id="ans" aria-live="polite"></div></article></div>';
 const controls=$('panel').querySelectorAll('select,input');
 for(const el of controls)if(el.id in state)el.value=state[el.id];
 $('panel').oninput=()=>{for(const el of controls)state[el.id]=el.value;fn()};
 fn();
}
const obs=(metric,year=2025)=>D.outcomes.find(r=>r.metric===metric&&r.year===year).value;
function lab(){
 if(market==='EU')pair('ReFuelEU Aviation · 2025',t('Where did the fuel go?','总量超过门槛，哪些机场收到了 SAF？'),
 [['2%',t('Supplier minimum','供应商最低份额')],[obs('saf_share')+'%',t('Share in reported fuel','申报供油中的 SAF')],[obs('airport_coverage')+'%',t('Airports receiving SAF','收到 SAF 的机场占比')]],
 t('<p>Through 2034 each supplier can average its deliveries across covered airports, weighted by fuel supplied. Aircraft operators face a separate refuelling rule at each airport.</p><p>In 2025, 102 of 115 suppliers reported. SAF reached 121 airports, up from 33 in 2024. The aggregate share cannot establish individual compliance.</p>','<p>2025 至 2034 年，同一供应商可按各适用机场的供油量加权计算份额。航空器运营人另有按机场核算的加油义务。</p><p>2025 年 115 家供应商中有 102 家申报，收到 SAF 的机场从 2024 年的 33 座增至 121 座。总量无法证明每家供应商均已履约。</p>'),
 [['E1',t('Regulation','法规原文')],['E9',t('2024 baseline','2024 年基线')],['E3',t('2025 report','2025 年报')],['E2',t('Coverage','机场覆盖')]],
 t('Illustration · two airports','两座机场的假设算例'),t('Can one airport get all the SAF?','同一供应商能否只向甲机场供应 SAF？'),
 hint(t('One supplier delivers 8,000 tonnes of fuel at A and 2,000 at B. Allocate 200 tonnes of eligible SAF between them. Only the total share rule is considered.','甲、乙机场分别供应 8,000 和 2,000 吨燃油。分配 200 吨合格 SAF，仅考察总份额约束。'))+range('split',t('SAF for airport A','分给甲机场的 SAF'),0,200,200,1),()=>{
 const a=+get('split'),b=200-a,qty=Math.abs(a-160),dest=a<160?t('A','甲'):t('B','乙');
 $('splitOut').textContent=a+t(' t',' 吨');
 $('ans').innerHTML=bar(t('Airport A','甲机场'),a/80,10,(a/80).toFixed(2)+'%')+bar(t('Airport B','乙机场'),b/20,10,(b/20).toFixed(2)+'%',true)+result(t('Weighted share stays at 2%','加权份额始终为 2%'),a===160?t('Both airports reach exactly 2%.','两座机场恰好各达 2%。'):t('A separate 2% rule for each airport would require shifting '+qty+' tonnes to airport '+dest+'.','若改成逐场考核，需向'+dest+'机场调入 '+qty+' 吨 SAF 才能使两地均达标。'))+hint(t('Bars show the physical share at each airport on a 0–10% scale.','条形显示各机场实际供油中 SAF 的占比，满刻度 10%。'))
 });
 if(market==='SG')pair(t('Passenger levy','客运征费'),t('Same flight, different levies?','同一班飞机上的旅客，都要交费吗？'),
 [['2026.10',t('Ticket sales start','客票销售起算月')],['2027.01',t('Departures start','客运离港起算月')],['2028.01',t('Cargo departures','货运离港起算月')]],
 t('<p>The levy on local departures depends on the next destination and cabin. Transit passengers are excluded. Both dates moved in March 2026. In September cargo was deferred again.</p><p>SAFCo manages fuel and environmental attributes separately. Eligible operators receive Scope 1 attributes in proportion to levy contributions.</p>','<p>新加坡始发的应征旅客按下一目的地和舱位计费，已被认定为过境的旅客免征。2026 年 3 月客货两项均延后，9 月公告单独再推迟货运。</p><p>SAFCo 将实物燃油和环境权益分开管理。超过最低贡献门槛的运营人按征费贡献比例分配 Scope 1 权益。</p>'),
 [['S1',t('Eligibility','征费对象')],['S2',t('Deferral','延期')],['S3',t('Allocation','权益分配')],['S4',t('Rates','费率')],['S5',t('Order','征费令')]],
 t('Announcement snapshots','按所选公告还原预期'),t('What would this passenger pay?','这张客票按当时的安排会征收多少？'),
 '<div class="inputs">'+sel('asof',t('Announcement','公告版本'),D.levy_windows.filter(r=>r.traffic==='pax').map(r=>[r.event_id,r.known_from]),'e09')+sel('od',t('Passenger type','旅客类型'),[['local',t('Local origin','新加坡始发')],['transit',t('Transit','已认定过境')]],'local')+'<label>'+t('Ticket sale','售票日')+'<input type="date" id="sold" value="2026-10-10"></label><label>'+t('Departure','离港日')+'<input type="date" id="dep" value="2027-01-15"></label>'+sel('zone',t('Next stop','下一站示例'),D.passenger_rates.filter(r=>r.cabin==='economy').map(r=>[r.band,r.band+' · '+field(r,'example')]),'II')+sel('cabin',t('Cabin','舱位'),[['economy',t('Economy / Premium economy','经济 / 超级经济')],['premium',t('Business / First','商务 / 头等')]],'economy')+'</div>',()=>{
 const w=D.levy_windows.find(r=>r.event_id===get('asof')&&r.traffic==='pax'),rate=D.passenger_rates.find(r=>r.band===get('zone')&&r.cabin===get('cabin'));
 const bad=!get('sold')||!get('dep')||get('sold')>get('dep'),transfer=get('od')==='transit',early=get('sold')<w.sales_from||get('dep')<w.departure_from;
 $('ans').innerHTML=result(bad?t('Check dates','请核对日期'):'S$ '+(transfer||early?0:rate.sgd_per_pax).toFixed(2)+t(' per passenger',' / 人'),bad?t('Enter dates with sale on or before departure.','售票日不得晚于离港日。'):transfer?t('Transit passengers are excluded.','过境旅客免征。'):early?t('At least one date is too early.','未同时满足两项日期条件。'):t('Both dates qualify. Band '+rate.band+' applies.','同时满足两项日期条件，按第 '+rate.band+' 档计费。'))+hint(t('Tickets sold from '+w.sales_from+' for departures from '+w.departure_from+'. Earlier plans show expectations only. Ordinary one-way tickets, excluding special exemptions and reissues.','该版要求售票日自 '+w.sales_from+' 起，离港日自 '+w.departure_from+' 起。早期版本用于重建当时预期。仅计普通单程客票，不含特殊豁免和改签。'))
 });
 if(market==='UK')pair('SAF Mandate · 2025',t('What counts towards compliance?','哪些燃料可以计入履约？'),
 [[obs('saf_reported'),t('Reported · million L','申报 SAF · 百万升')],[obs('saf_certified'),t('Certified · million L','认证 SAF · 百万升')],[obs('issued'),t('Million certificates','证书 · 百万张')]],
 t('<p>Certificates reflect emissions savings. Suppliers can trade them or pay a buy-out for shortfalls. The three figures above use different definitions.</p><p>December 2026 guidance retains the overall obligation and shows a proposed change to the power-to-liquid (PtL) requirement for 2028–31. Parliamentary approval is pending.</p>','<p>证书按减排表现签发，供应商可交易证书或支付买断款。申报量、认证量和证书数各有含义。</p><p>2026 年 12 月的指南同时列出既定安排和待批准方案。后者改变 2028 至 2031 年电制液体燃料（PtL）的子义务，未改变总义务。</p>'),
 [['B1',t('Order','法令')],['B2',t('Tables 3 & 6','指南表 3 和表 6')],['B4',t('Response','政府回应')],['B3',t('Final statistics','最终统计')]],
 t('Proposal pending','待批准方案'),t('How much would the PtL share fall?','两条路径下的 PtL 比例相差多少？'),
 '<div class="inputs">'+sel('year',t('Year','义务年份'),[2028,2029,2030,2031].map(y=>[y,y]),2030)+sel('basis',t('Denominator','统一分母'),[['total_fuel',t('Total fuel','总燃料')],['obligated_energy',t('Obligated amount','供应商义务基数')]],'total_fuel')+'</div>',()=>{
 const value=(v,m)=>D.rules.find(r=>r.version===v&&r.metric===m&&r.basis===(m==='hefa_cap'?'main_obligation':get('basis'))&&r.year_from===+get('year')).value;
 const a=value('base','ptl'),b=value('proposal','ptl'),tot=value('base','total'),diff=+(a-b).toFixed(3);
 $('ans').innerHTML=bar(t('Current','既定路径'),a,a,a+'%')+bar(t('Proposed','待批方案'),b,a,b+'%',true)+result(t('Overall obligation stays at ','总义务均为 ')+tot+'%',t('PtL falls by '+diff+' percentage points. The main obligation rises from '+value('base','main')+'% to '+value('proposal','main')+'%.','PtL 子义务减少 '+diff+' 个百分点。主项从 '+value('base','main')+'% 调至 '+value('proposal','main')+'%。'))+hint(t('HEFA cap as a share of the main obligation','相关 HEFA 证书抵用上限占主项义务的比例')+'　'+value('base','hefa_cap')+'% → '+value('proposal','hefa_cap')+'%')+hint(t('Bars use the current PtL level as the reference. Totals are rounded independently.','条形以当年既定 PtL 义务为基准，分项与合计分别取整。'))
 });
 if(market==='HK')pair(t('Policy target','政策目标'),t('What has Hong Kong committed to?','香港已经作出了哪些政策承诺？'),
 [['1–3%',t('Consumption target','使用比例目标')],['2030',t('Target year','目标年份')],['2028',t('Study deadline','最迟完成研究年份')]],
 t('<p>Hong Kong set a target for departures from its international airport. It plans to complete a study of a mandatory mechanism by 2028. These documents do not establish an effective mandate date.</p><p>The example separates physical uplift from claims elsewhere. Local air quality analysis needs independent evidence on fuel use and emissions.</p>','<p>香港针对国际机场出发航班提出使用目标，并要求在 2028 年或之前完成强制使用比例机制的研究。不能据此录入强制义务生效日。</p><p>研究中可以另设假想的证书认可范围，比较本地实物使用量及异地环境权益。机场附近的污染暴露仍需燃烧与排放数据。</p>'),
 [['H1',t('Policy Address','施政报告')],['H2',t('Legislative Council','立法会致辞')]],
 t('Hypothetical policy','假设算例 · 非现行规则'),t('How much SAF is uplifted locally?','若认可异地权益，本地会加注多少？'),
 hint(t('Assume 10,000 tonnes of total fuel and one-for-one recognition of off-site claims without double counting.','假设总用油为 10,000 吨，假想制度允许按吨等量计入异地权益，且无重复申领。'))+range('target',t('Assumed target','假设认可比例'),1,3,2,.5)+range('away',t('Share covered by off-site claims','其中用异地权益满足的份额'),0,100,50,10),()=>{
 let a=+get('target')*100,b=Math.round(a*get('away')/100);$('targetOut').textContent=get('target')+'%';$('awayOut').textContent=get('away')+'%';
 $('ans').innerHTML=bar(t('Local uplift','本地加注'),a-b,a,(a-b)+t(' t',' 吨'))+bar(t('Off-site','异地权益'),b,a,b+t(' t equiv.',' 吨当量'),true)+result(t('Local physical share ','本地实物占比 ')+Number(((a-b)/100).toFixed(2))+'%',t('The example recognises '+a+' tonnes in total. The cited policy does not confirm the use of off-site claims.','假想口径共认可 '+a+' 吨当量。香港目标文件没有据此确认异地权益可抵用。'))
 })
}
const labels={
 council_position:'理事会立场',negotiation:'谈判',month_only:'仅知月份',meeting:'会议',relaxed:'放宽要求',not_retained:'谈判未保留',not_selected:'未采纳',ended:'已终止',on_hold:'暂缓',review:'继续评估',strengthened:'加强或扩大范围',unchanged:'维持原值',clarified:'明确范围或目标',redesigned:'调整设计',estimate_revised:'估算修订',
 announced_plan:'已公布计划',assessment_option:'评估备选',commission_proposal:'欧委会提案',consultation_option:'咨询备选',decision:'政府决定',estimate:'初步估算',parliament_position:'议会立场',policy_preference:'政策倾向',stakeholder_request:'参与者建议',statutory_review:'法定评估',
 confirmed:'已确认',not_chosen:'未选用',planned:'拟实施',preference:'初步倾向',rejected:'明确否决',reported_delay:'已说明延误',screened_out:'初评剔除',superseded:'已被后续安排替代',under_review:'研究中',allocation:'分配',amendment:'修正案',assent:'批准',assessment:'评估',plan:'规划',procurement:'采购',referral:'送交审查',roadmap:'路线图',royal_assent:'御准',signature:'签署',guidance_release:'发布指南',official_journal:'公报发布',opened:'启动',speech:'讲话',vote:'表决',year_only:'仅知年份',date:'日期',gbp_per_litre:'英镑/升等值',passengers:'人次',sgd_per_pax:'新元/人',kt:'千吨',min_ghg_saving:'最低减排率',initial_tender:'首批招标量',
 published:'公布',application:'开始适用',made:'制定',in_force:'生效',government_response:'政府回应',guidance_update:'指南更新',announced:'宣布',deferred:'延期',split:'客货分开',policy_address:'施政报告',reaffirmed:'重申',proposal:'提案',general_approach:'共同立场',provisional_agreement:'临时协议',adoption:'通过',consultation:'咨询',institution:'机构设立',trial:'试点',study_update:'研究进度',release:'数据发布',page_update:'网页更新',historical_target:'历史目标',historical_proposal:'历史提案',enacted:'已制定',pending_approval:'待批准',target:'目标',conditional_target:'有条件目标',study:'研究',listed:'列名',not_listed:'未列名',listed_uncertain:'范围待确认',struck_out:'原文划除',pax:'旅客',cargo:'货物',airport:'机场',operator:'运营人',economy:'经济舱及超经',premium:'商务及头等舱',base:'既定',total_fuel:'总燃料',obligated_energy:'供应商义务基数',main_obligation:'主项义务',main:'主项',ptl:'电制液体燃料',total:'合计',hefa_cap:'HEFA 上限',annual_min:'年度下限',period_avg_min:'期间平均下限',max:'上限',min:'下限',gt:'超过',rate:'费率',range:'区间',goal_start:'目标起点',deadline:'期限',obligation:'义务',allowed:'允许',saf_total:'SAF 总份额',synthetic:'合成燃料',uplift:'加油比例',airport_pooling:'跨机场加权',saf_fine_floor:'罚款下限',main_buyout:'主项买断',ptl_buyout:'PtL 买断',carry_forward_main:'主项结转',scope1_threshold:'范围一门槛',uplift_goal:'加注目标',consumption_goal:'使用目标',mandate_study:'强制机制研究',pct:'百分数',million_t:'百万吨',million_L:'百万升',million_certificates:'百万张',count:'数量',flag:'标志',multiple:'倍数',year:'年份',reported:'报告值',final:'最终值',corrected:'更正版',law:'法规',statement:'声明',scope_list:'名录',announcement:'公告',statistics:'统计',agency_page:'机构网页',guidance:'指南',response:'回应',updated:'更新'
};
const header={
 citation_key:'引文编号',company_no:'公司注册号',limit:'证据局限',registry:'备案目录',
 funding_key:'资助编号',call_no:'轮次',announced_gbp:'分配额（英镑）',traced_gbp:'可追踪支出（英镑）',gap_gbp:'差额（英镑）',entries:'记录数',first_spend:'最早记账日',last_spend:'最后记账日',periods:'月报链接',month:'月份',first_published:'首次发布',version_date:'版本日期',publication_url:'月报',asset_url:'原始数据',
 project_key:'档案编号',project_name:'名称',location:'地点',project_scope:'项目范围',topics:'追踪事项',summary:'沿革',evidence_keys:'来源编号',evidence_id:'来源编号',link_id:'关联编号',source_date:'资料日期',
 topic:'议题',before:'原方案',after:'后续安排',interpretation:'说明',prior_source:'原方案来源',prior_locator:'原方案出处',before_value:'原值',after_value:'新值',before_date:'原定日期',after_date:'调整日期',prior_date:'基准事件日期',prior_stage:'原方案阶段',change_type:'变化类型',prior_event_id:'基准事件编号',decision_group:'决策组',
 date_type:'日期类型',source_type:'来源类别',document_date:'文件日期',title:'标题',url:'原文',issuer:'发布机构',source_id:'来源',locator:'原文位置',instrument_id:'工具编号',market:'辖区',actor:'主体',scope:'适用范围',mechanism:'政策工具',settlement:'履约安排',rule_id:'规则编号',version:'版本',status:'状态',metric:'指标',year_from:'起始年',year_to:'截止年',operator:'约束',value:'数值',upper_value:'上界',unit:'单位',basis:'分母或口径',note:'注释',event_id:'事件编号',event_date:'事件日期',event_type:'类型',detail:'事件',window_id:'窗口编号',known_from:'公告日期',traffic:'类别',sales_from:'销售起算日',departure_from:'离港起算日',rate_id:'费率编号',band:'区域',cabin:'客舱',sgd_per_pax:'每人新元',areas:'覆盖地区',example:'示例',outcome_id:'结果编号',year:'年份',population:'统计口径',release:'发布版本',data_cutoff:'数据截止日',airport_year:'机场年度编号',icao:'ICAO',iso2:'国家代码',listing:'列名状态',operator_year:'运营人年度编号',crco_id:'CRCO 编号',operator_name:'运营人原名',operator_state:'原文所属地',change_id:'记录编号',kind:'类别',match_key:'匹配码',name:'名称',previous_year:'前期年份',previous_status:'前期列名',current_year:'后期年份',current_status:'后期列名',previous_source:'前期来源',current_source:'后期来源'
};
function nice(s){return String(s).replaceAll('_',' ').replace(/^./,a=>a.toUpperCase())}
function term(s){return t(({ptl:'PtL',hefa_cap:'HEFA cap',min_ghg_saving:'Minimum GHG saving',on_hold:'On hold',not_retained:'Not retained in negotiations',relaxed:'Requirement eased',strengthened:'Stronger or broader',in_force:'In force',sgd_per_pax:'SGD per passenger',gbp_per_litre:'GBP per litre equivalent'})[s]||nice(s),labels[s]||s)}
const selected=(r,m)=>m==='all'||rowMarket(r)===m;
// Imprecise periods enter a date-filtered timeline only when the whole period has elapsed.
function periodEnd(x){
 if(x.length===4)return x+'-12-31';
 if(x.length===7){const [y,m]=x.split('-');return x+'-'+new Date(Date.UTC(+y,+m,0)).getUTCDate()}
 return x
}
const focusTypes=['relaxed','deferred','not_selected','not_retained','on_hold','ended'];
const kinds=[...focusTypes,'review','strengthened','unchanged','redesigned','clarified','estimate_revised'];
const values=k=>[...new Set(D.policy_changes.map(r=>r[k]))].sort();
let kind=pick('kind',['all','focus',...kinds],'all'),stage=pick('stage',values('prior_stage'),'all'),outcome=pick('status',values('status'),'all');
const choice=(id,label,keys,v,first)=>sel(id,label,[['all',first],...keys.map(k=>[k,k==='focus'?t('Easing, delays & dropped options','放宽、延期、搁置与退出'):term(k)])],v);
const ukTopics={
 focus:['Changes to plans and partners','计划调整与参与方变动'],timing:['Schedule revisited','进度目标变化'],scale:['Lower planned output','规划产量下调'],
 scope:['Scope or location','范围或选址变化'],supply:['Later supply forecast','供货预期推迟'],partner:['Partner or ownership change','合作与股权变化'],
 exit:['Hold or cancellation report','搁置或取消报道'],check:['Milestone unverified','节点待核实'],development:['Development','开发进展'],operating:['Operation reported','披露运行']
};
const ukScopes={commercial:['Commercial proposal or plant','商业方案或工厂'],demo:['Research or demonstration','研发与示范'],upstream:['Upstream','上游配套'],study:['Study or siting','研究与选址']};
const ukSources=by('uk_evidence','evidence_id');
const ukName=(dict,k)=>dict[k]?t(...dict[k]):k;
const ukLabels=r=>r.topics.split(' ').map(k=>ukName(ukTopics,k));
let topic=pick('topic',Object.keys(ukTopics),'all'),facility=pick('facility',Object.keys(ukScopes),'all');
function projectMatches(r){
 const tags=r.topics.split(' ');
 return (facility==='all'||facility===r.project_scope)&&(topic==='all'||(topic==='focus'?tags.some(k=>['timing','scale','partner','exit','scope','supply'].includes(k)):tags.includes(topic)))
}
function projectReferences(keys){
 return keys.split(' ').map(k=>{
  const s=ukSources[k],title=s.issuer+' · '+(s.source_date||t('Undated','日期未明'))+' · '+s.title;
  return '<a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer" title="'+esc(title)+'">'+esc(title)+' ↗</a>'
 }).join('')
}
function projects(){
 tab='uk_projects';market='all';
 const selectUK=(id,title,dict,value)=>sel(id,title,[['all',t('All','全部')],...Object.keys(dict).map(k=>[k,ukName(dict,k)])],value);
 $('panel').innerHTML='<article class="card compareTop"><div class="line"><h2>'+t('UK SAF project histories','英国 SAF 项目沿革')+'</h2><span class="over" id="count" aria-live="polite"></span></div>'+
 hint(t('Follow proposals, upstream facilities and pilot plants alongside commercial projects. Several profiles can describe one supply chain or different designs for the same site. Timetables are forecasts. A missed update does not establish cancellation.','商业项目、上游配套、试验装置和可研分别记录。同一供应链或厂址可对应多条方案。年份可能是目标，未更新不能推定取消。'))+
 '<div class="ukcontrols">'+selectUK('topic',t('Topic','追踪事项'),ukTopics,topic)+selectUK('facility',t('Scope','项目范围'),ukScopes,facility)+
 '<label>'+t('Search both languages','双语检索')+'<input type="search" id="query" placeholder="'+t('Site, sponsor or fuel','地点、开发商或燃料')+'"></label></div>'+
 '<div class="line actions"><div class="tools"><button id="focus">'+t('Changes to plans and partners','只看计划调整与参与方变动')+'</button><button id="clear">'+t('Reset','重置')+'</button></div><button id="export">'+t('Export matches · CSV','导出筛选结果 · CSV')+'</button></div></article>';
 $('db').innerHTML='<div id="rows"></div><div class="line pager"><span id="position"></span><div class="tools"><button id="prev">'+t('Previous','上一页')+'</button><button id="next">'+t('Next','下一页')+'</button></div></div>';
 const refresh=()=>{
  topic=get('topic');facility=get('facility');$('focus').setAttribute('aria-pressed',String(topic==='focus'));
  updateRows();writeUrl()
 };
 $('topic').onchange=$('facility').onchange=refresh;
 $('query').oninput=updateRows;$('export').onclick=download;
 $('clear').onclick=()=>{$('topic').value=$('facility').value='all';$('query').value='';refresh()};
 $('focus').onclick=()=>{$('topic').value=topic==='focus'?'all':'focus';refresh()};
 for(const [id,n] of [['prev',-1],['next',1]])$(id).onclick=()=>{page+=n;pageRows();$('panel').scrollIntoView?.({block:'start'})};
 refresh()
}
function drawProjects(){
 const start=page*batch(),n=rows.length;
 $('count').textContent=n+' / '+D.uk_projects.length+t(' profiles',' 条档案');
 $('rows').innerHTML=rows.slice(start,start+batch()).map(r=>'<article class="pair ukprofile"><div class="line"><small>'+esc(r.project_key+' · '+r.location+' · '+ukName(ukScopes,r.project_scope))+'</small><div>'+ukLabels(r).map(x=>'<span class="tag">'+esc(x)+'</span>').join(' ')+'</div></div><h3>'+esc(r.project_name)+'</h3><p>'+esc(field(r,'summary'))+'</p><details><summary>'+t('View sources','查看依据')+' · '+r.evidence_keys.split(' ').length+'</summary><div class="ukevidence">'+projectReferences(r.evidence_keys)+'</div></details></article>').join('')||hint(t('No matches. Try another filter.','无匹配记录，请调整筛选条件。'));
 $('prev').disabled=!start;$('next').disabled=start+batch()>=n;$('export').disabled=!n;
 $('position').textContent=n?(start+1)+'–'+Math.min(start+batch(),n)+' / '+n:''
}

function comparisons(){
 tab='policy_changes';
 $('panel').innerHTML='<article class="card compareTop">'+
 '<div class="line"><h3>'+t('How did the policy change?','政策后来怎么改了？')+'</h3><span class="over" id="totals" aria-live="polite"></span></div>'+
 hint(t('Each comparison follows one provision. A decision can change several years or dates. Check the original stage before treating a change as a rollback.','每条对照跟踪一项条款。一次决策可以改变多个年份或日期，判断政策是否退坡时请先看原方案所处阶段。'))+
 '<div class="compareControls">'+choice('kind',t('Change','变化类型'),['focus',...kinds],kind,t('All changes','全部变化'))+
 choice('stage',t('Starting point','原方案阶段'),values('prior_stage'),stage,t('Any starting point','全部阶段'))+
 choice('outcome',t('Outcome status','结果状态'),values('status'),outcome,t('Any status','全部状态'))+
 '<label>'+t('Search both languages','双语检索')+'<input id="query" type="search" placeholder="'+t('e.g. 2050, HEFA, cargo','例如 2050、HEFA、货运')+'"></label></div>'+
 '<div class="line actions"><div class="tools"><button id="focus">'+t('Easing, delays & dropped options','只看放宽、延期、搁置与退出')+'</button><button id="clear">'+t('Clear filters','重置筛选')+'</button></div><div class="tools"><span id="count" class="tag"></span><button id="export" class="primary">'+t('Export CSV','导出 CSV')+'</button></div></div></article>';
 $('db').innerHTML='<div id="rows"></div><div class="line pager"><span id="position"></span><div class="tools"><button id="prev">'+t('Previous','上一页')+'</button><button id="next">'+t('Next','下一页')+'</button></div></div>';
 const refresh=()=>{
  kind=get('kind');stage=get('stage');outcome=get('outcome');
  $('focus').setAttribute('aria-pressed',String(kind==='focus'));
  updateRows();writeUrl()
 };
 for(const k of ['kind','stage','outcome'])$(k).onchange=refresh;
 $('query').oninput=updateRows;
 $('export').onclick=download;
 $('clear').onclick=()=>{$('kind').value=$('stage').value=$('outcome').value='all';$('query').value='';refresh()};
 $('focus').onclick=()=>{$('kind').value=kind==='focus'?'all':'focus';refresh()};
 for(const [id,n] of [['prev',-1],['next',1]])$(id).onclick=()=>{page+=n;pageRows();$('panel').scrollIntoView?.({block:'start'})};
 refresh()
}
function drawComparisons(){
 const start=page*batch(),n=rows.length;
 $('count').textContent=n+t(' comparisons',' 条对照');
 $('totals').textContent=new Set(rows.map(r=>r.decision_group)).size+t(' decision groups',' 个决策组');
 function cite(r,prior){
  const k=prior?r.prior_source:r.source_id,loc=prior?r.prior_locator:r.locator;
  return '<small>'+src(k)+' · '+sources[k].document_date+' · '+esc(loc)+'</small>'
 }
 function leg(r,prior){
  return '<div><small>'+esc(term(prior?r.prior_stage:r.status))+' · '+(prior?r.prior_date:r.event_date)+'</small><p>'+esc(field(r,prior?'before':'after'))+'</p>'+cite(r,prior)+'</div>'
 }
 $('rows').innerHTML=rows.slice(start,start+batch()).map(r=>{
  const flag=focusTypes.includes(r.change_type);
  const links='<div class="legs">'+leg(r,true)+leg(r,false)+'</div>';
  const badge='<span class="tag '+(flag?'amber':'')+'">'+esc(term(r.change_type))+'</span> ';
  const state='<span class="tag '+(r.status==='pending_approval'?'pending':'')+'">'+esc(term(r.status))+'</span>';
  return '<article class="pair"><div class="line"><small>'+countries()[r.market]+' · '+esc(field(inst[r.instrument_id],'mechanism'))+' · '+r.event_date+'</small><div>'+badge+state+'</div></div><h3>'+esc(field(r,'topic'))+'</h3>'+links+
   '<div class="line notes"><span>'+esc(field(r,'interpretation'))+'</span><small>'+t('Group ','组 ')+esc(r.decision_group)+'</small></div></article>'
 }).join('')||hint(t('No matches. Clear filters or choose a different market.','没有匹配的对照。请重置筛选或更换辖区。'));
 $('prev').disabled=page===0;$('next').disabled=start+batch()>=n;$('export').disabled=!n;
 $('position').textContent=n?(start+1)+'–'+Math.min(start+batch(),n)+' / '+n:''
}
const batch=()=>['changes','projects'].includes(view)?8:30;
function writeUrl(){
 if(location.protocol==='file:')return;
 const p=new URLSearchParams({lang,view,market});
 if(view==='data')p.set('table',tab);
 if(view==='changes')for(const [k,v] of Object.entries({kind,stage,status:outcome}))if(v!=='all')p.set(k,v);
 if(view==="projects"){if(topic!=="all")p.set("topic",topic);if(facility!=="all")p.set("facility",facility)}
 history.replaceState(null,'','?'+p)
}

let end=meta.as_of;
function timeline(){
 $('panel').innerHTML='<article class="card"><div class="line"><h3>'+t('Policy timeline','政策时间线')+'</h3><div class="tools"><label>'+t('Events through','事件截止日')+' <input id="cutoff" type="date" min="2011-01-01" max="'+meta.as_of+'" value="'+end+'"></label><button id="reset">'+t('Latest','最新')+'</button></div></div>'+hint(t('Filter by event date. A year or month appears once that period has ended. A later source may document an earlier event.','按事件发生时间筛选。仅知年份或月份时，到该时段结束才显示。后发文件可能回溯早期事件。'))+'<div class="rail" id="timeline"></div></article>';
 $('cutoff').onchange=()=>{
 end=get('cutoff')||meta.as_of;
 const rows=D.events.filter(r=>selected(r,market)&&periodEnd(r.event_date)<=end).reverse();
 $('timeline').innerHTML=rows.map(r=>'<div class="event"><time>'+r.event_date+'</time><div><small>'+countries()[rowMarket(r)]+' · '+term(r.event_type)+'</small>'+esc(field(r,'detail'))+'</div>'+src(r.source_id)+'</div>').join('')||hint(t('No earlier events in this sample.','样本内没有更早的事件。'));
 $('timeline').scrollTop=0;updateRows()
 };
 $('reset').onclick=()=>{$('cutoff').value=meta.as_of;$('cutoff').onchange()};
 $('cutoff').onchange()
}
let entity='airport',onlyChanges=true;
function coverage(){
 const a=meta.comparison_years;
 $('panel').innerHTML='<article class="card">'+cap('ReFuelEU Aviation',a.join(' → '))+'<h2>'+t('Who appears in both editions?','哪些机场和运营人连续两年列名？')+'</h2><div class="line"><div class="tools">'+sel('entity',t('Match by','匹配字段'),[['airport',t('Airport · ICAO','机场 · ICAO')],['operator',t('Aircraft operator · CRCO','航空器运营人 · CRCO')]],entity)+'</div><label><input id="change" type="checkbox" '+(onlyChanges?'checked':'')+'> '+t('Show status changes only','仅显示列名状态变化')+'</label></div><div id="counts"></div>'+hint(t('These are published reference lists. Absence does not imply exemption. A listing is not evidence of SAF delivery, a flight or compliance. Struck-out entries are kept as a separate status. Spain’s LEAM carries an uncertainty note in 2026.','名录仅供参考。未列名不能推定豁免，列名也不能证明实际供油、执飞或履约。原文划除项单列，2026 年西班牙 LEAM 的适用范围待确认。'))+'<div id="scopeSources"></div></article>';
 $('change').onchange=()=>{onlyChanges=$('change').checked;updateRows()};
 $('entity').onchange=()=>{
 entity=get('entity');const rows=D.list_changes.filter(r=>r.kind===entity),listed=x=>x==='listed'||x==='listed_uncertain';
 $('counts').innerHTML=stat([[rows.filter(r=>listed(r.previous_status)).length,a[0]+t(' listed',' 年列名')],[rows.filter(r=>listed(r.current_status)).length,a[1]+t(' listed',' 年列名')],[rows.filter(r=>listed(r.previous_status)&&listed(r.current_status)).length,t('Listed in both','两年均列名')]])+hint(t('Totals include flagged listings and exclude crossed-out entries. Search the table below by name or identifier.','统计含范围待确认项，不计原文划除项。下表可按名称或编号检索。'));
 $('scopeSources').innerHTML=refs((entity==='airport'?['E4','E5']:['E10','E11']).map((id,i)=>[id,a[i]+t(' edition',' 年名录')]));
 $('query').value='';updateRows()
 };
 $('entity').onchange()
}
const months=by('uk_months','month');
const gbp=x=>(x<0?'−':'')+'£'+Math.abs(x).toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2});
const outbound=(url,title)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(title)+' ↗</a>';
function funding(){
 market='all';
 const top=[...D.uk_funding].sort((a,b)=>b.gap_gbp-a.gap_gbp).slice(0,6);
 const bars=top.map(r=>'<div class="fundrow"><span>'+esc(r.project_name)+'</span><div><i style="width:'+100*r.gap_gbp/top[0].gap_gbp+'%"></i></div><b>£'+(r.gap_gbp/1e6).toFixed(2)+'m</b></div>').join('');
 $('panel').innerHTML='<div class="card"><h3>'+t('Advanced Fuels Fund · Windows 1 and 2','英国先进燃料基金 · 第一轮与第二轮')+'</h3>'+
 stat([['£135.27m',t('Allocated across 14 awards','14 笔分配额')],['£100.73m',t('80 matched spending entries','匹配到 80 条支出')],['£34.54m',t('Difference, all awards','合计差额')]])+
 '<h4>'+t('Six largest differences between allocations and published spending','分配额与可追踪支出差额最大的六个项目')+'</h4>'+bars+
 hint(t('Parliament reported £135m allocated and £101m spent, each rounded separately. The table reconstructs spending from DfT disclosures over £25,000. Differences may reflect coverage, posting dates or grant revisions. They do not prove a withdrawal. The chart covers all awards. Search filters only the table below.','议会答复中分配额和支出额分别取整为 1.35 亿和 1.01 亿英镑。下表从交通部超过 2.5 万英镑的支出公开表重建。披露范围、记账时间或资助变更均会影响差额，不能据此认定撤资。上图固定展示全样本，检索仅筛选下表。'))+
 '<div class="refs">'+outbound('https://questions-statements.parliament.uk/written-questions/detail/2024-04-22/23052',t('Award amounts','议会分配明细'))+outbound('https://questions-statements.parliament.uk/written-questions/detail/2026-06-22/11739/',t('Official spending totals','政府支出答复'))+'<a href="?lang='+lang+'&view=data&table=uk_months">'+t('Monthly files','月度原表')+'</a><a href="?lang='+lang+'&view=projects">'+t('Project histories','项目沿革')+'</a></div></div>';
 const cards=top.map(r=>{
  const c=D.uk_finance.find(x=>x.funding_key===r.funding_key);
  const links=D.uk_filings.filter(x=>x.funding_key===r.funding_key).map(e=>
   '<li>'+outbound(e.url,e.title)+' · '+esc(e.locator)+(e.registry?' · '+outbound(e.registry,e.company_no):'')+'</li>').join('');
  return '<details class="corp"><summary>'+esc(c.project_name)+'</summary><p>'+esc(field(c,'summary'))+'</p>'+hint(esc(field(c,'limit')))+'<ul>'+links+'</ul></details>'
 }).join('');
 const browse=(k)=>'<a href="?lang='+lang+'&view=data&table='+k+'">'+tables()[k]+' ↗</a>';
 $('panel').innerHTML+='<div class="card finance"><h3>'+t('What the company records show','六个项目的企业财务与担保')+'</h3>'+
 hint(t('Open each project for ownership, financing and claims evidence. No final DfT net settlement was located for any of the six. Window 2 normally reimburses evidenced costs in arrears. Unused annual budgets do not automatically carry over.','展开项目可查股权、融资及申报证据。六项均未找到交通部的最终净结算单。第二轮通常按合格费用事后报销，未用年度额度不会自动结转。'))+
 '<div class="refs">'+browse('uk_finance')+browse('uk_filings')+outbound(D.uk_filings.find(e=>e.issuer==='DfT / Ricardo').url,t('Window 2 guidance','第二轮规则'))+'</div>'+cards+'</div>';
}
const orders={
 uk_finance:'project_name summary limit project_key funding_key',
 uk_filings:'project_name issuer company_no document_date title locator url registry funding_key project_key citation_key',
 uk_funding:'project_name call_no announced_gbp traced_gbp gap_gbp entries first_spend last_spend note periods project_key funding_key',
 uk_months:'month first_published version_date publication_url asset_url',
 uk_projects:'project_key project_name location project_scope topics summary evidence_keys',uk_evidence:'evidence_id issuer source_date title url',uk_links:'link_id project_key evidence_id',
 policy_changes:'event_date market topic change_type prior_stage before after status interpretation prior_date prior_source prior_locator source_id locator metric before_value after_value unit before_date after_date decision_group prior_event_id event_id change_id instrument_id',
 rules:'rule_id instrument_id status year_from year_to metric value upper_value unit operator basis version source_id locator note',
 events:'event_date instrument_id detail event_type source_id locator event_id',
 instruments:'instrument_id mechanism actor scope settlement source_id locator market',
 sources:'source_id market document_date issuer title source_type date_type url',
 airport_scope:'icao year iso2 listing source_id note locator airport_year market',
 operator_scope:'crco_id operator_name year operator_state listing source_id locator operator_year market',
 list_changes:'match_key name kind previous_year previous_status current_year current_status previous_source current_source change_id market',
 levy_windows:'known_from traffic sales_from departure_from event_id window_id instrument_id',
 outcomes:'outcome_id year population value unit release source_id metric data_cutoff locator note instrument_id',
 passenger_rates:'band example cabin sgd_per_pax areas source_id locator rate_id instrument_id'
};
const coded='change_type prior_stage status event_type listing previous_status current_status operator traffic kind cabin source_type date_type release'.split(' ');
function show(r,k){
 const x=field(r,k);if(x===''||x==null)return '—';
 if(k.endsWith('_gbp')&&tab==='uk_funding')return gbp(x);
 if(k==='periods'&&tab==='uk_funding')return x.split(' ').map(m=>outbound(months[m].publication_url,m)).join(' ');
 if(k==='asset_url'||k==='publication_url')return outbound(x,k==='asset_url'?'CSV':t('Open','查看'));
 if(['source_id','prior_source','previous_source','current_source'].includes(k))return src(x);
 if(k==='project_scope')return esc(ukName(ukScopes,x));
 if(k==='topics')return esc(ukLabels(r).join(' · '));
 if(k==='registry')return outbound(x,t('Register','目录'));
 if(k==='url'&&['uk_evidence','uk_filings'].includes(tab))return '<a target="_blank" rel="noopener noreferrer" href="'+esc(x)+'">'+t('Open','查看')+' ↗</a>';
 if(k==='evidence_id')return '<a target="_blank" rel="noopener noreferrer" href="'+esc(ukSources[x].url)+'">'+esc(x)+' ↗</a>';
 if(k==='url')return src(r.source_id,t('Open','查看'));
 if(k==='event_id'&&tab==='levy_windows')return src(events[x].source_id,x);
 if(k==='market')return countries()[x];
 if(coded.includes(k))return esc(term(x));
 if(lang==='zh'&&['metric','unit','version'].includes(k)&&labels[x])return esc(labels[x]);
 return esc(x)
}
let tab='rules',rows=[],page=0;

function updateRows(){
 const q=get('query').trim().toLowerCase(),m=$('filter')?get('filter'):view==='scope'?'EU':market;
 rows=D[tab].filter(r=>selected(r,m));
 if(view==='projects')rows=rows.filter(projectMatches);
 if(view==='changes')rows=rows.filter(r=>(kind==='all'||(kind==='focus'?focusTypes.includes(r.change_type):r.change_type===kind))&&(stage==='all'||r.prior_stage===stage)&&(outcome==='all'||r.status===outcome));
 if(view==='history')rows=rows.filter(r=>periodEnd(r.event_date)<=end);
 if(view==='scope')rows=rows.filter(r=>r.kind===entity&&(!onlyChanges||r.previous_status!==r.current_status));
 if(q)rows=rows.filter(r=>Object.values(r).concat(Object.values(r).map(x=>labels[x]||'')).join(' ').toLowerCase().includes(q));
 page=0;pageRows()
}
function pageRows(){
 if(view==='projects')return drawProjects();
 if(view==='changes')return drawComparisons();
 const size=batch();
 const cols=orders[tab].split(' '),start=page*size;
 $('count').textContent=rows.length+t(' records',' 条');
 $('rows').innerHTML='<thead><tr>'+cols.map(k=>'<th title="'+k+'">'+t(({icao:'ICAO',crco_id:'CRCO ID',iso2:'ISO 2',sgd_per_pax:'SGD / pax'})[k]||nice(k),header[k]||k)+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(start,start+size).map(r=>'<tr>'+cols.map(k=>'<td class="'+(String(field(r,k)).length>23||['detail','note','title','population','scope','settlement','operator_name'].includes(k)?'long':'')+'">'+show(r,k)+'</td>').join('')+'</tr>').join('')+'</tbody>';
 $('rows').parentElement.scrollTo(0,0);
 $('prev').disabled=page===0;$('next').disabled=start+size>=rows.length;$('export').disabled=!rows.length;
 $('position').textContent=rows.length?(start+1)+'–'+Math.min(start+size,rows.length)+' / '+rows.length:t('No matching records. Try another filter.','无匹配记录，请调整筛选条件。');
}
function download(){
 if(!rows.length)return;
 const csv=[Object.keys(rows[0]),...rows.map(r=>Object.values(r))].map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='SAF_'+tab+'_'+meta.version+'.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function table(initial){
 tab=initial;
 const lock=view==='funding'||view==='scope'||view==='history';
 $('db').innerHTML='<div class="line"><h3>'+t('Research data','研究数据')+' <span class="tag" id="count"></span></h3><div class="tools">'+(lock?'':'<select aria-label="'+t('Table','数据表')+'" id="table">'+opts(Object.entries(tables()),tab)+'</select><select id="filter" aria-label="'+t('Market','辖区')+'">'+opts(Object.entries(countries()),market)+'</select>')+'<input type="search" aria-label="'+t('Search','搜索')+'" placeholder="'+(view==='scope'?t('Name or code','名称或编号'):t('Search records','搜索记录'))+'" id="query"><button id="export" class="primary">'+t('Export CSV','导出 CSV')+'</button></div></div>'+hint(t('Search across both languages. Export includes all matching rows and both languages. Scroll right for source details.','中英文均可搜索。导出包含全部匹配记录和双语字段。向右滚动可查来源。'))+'<div class="scroll"><table id="rows"></table></div><div class="line pager"><span id="position"></span><div class="tools"><button id="prev">'+t('Previous','上一页')+'</button><button id="next">'+t('Next','下一页')+'</button></div></div>';
 if(!lock){
 $('table').onchange=()=>{tab=get('table');$('query').value='';if(!D[tab].some(r=>selected(r,get('filter'))))$('filter').value='all';updateRows()};
 $('filter').onchange=updateRows}
 $('query').oninput=updateRows;$('export').onclick=download;
 $('prev').onclick=()=>{page--;pageRows()};$('next').onclick=()=>{page++;pageRows()};updateRows()
}
function render(keep=false){
 const saved=keep?{q:get('query'),filter:$('filter')?.value,tab,page}:null;
 const views={lab:t('Policy examples','政策案例'),changes:t('Policy changes','政策变更'),history:t('Timeline','政策时间线'),projects:t('UK projects','英国项目'),scope:t('EU coverage','欧盟名录'),data:t('Data & methods','数据与方法'),funding:t('UK funding','英国资助')};
 document.documentElement.lang=t('en','zh-CN');
 $('title').textContent=t('Global SAF Policy Database','全球可持续航空燃料政策数据库');
 document.title=$('title').textContent+' · '+views[view];
 $('back').textContent='← '+t('SAF Policy Research','SAF 政策研究');
 $('strap').textContent=t('Research pilot','研究试行版')+'  v'+meta.version+'　/　'+meta.as_of+'　/　'+D.events.length+t(' events',' 项事件')+'  ·  '+D.policy_changes.length+t(' comparisons',' 条对照')+'  ·  '+D.sources.length+t(' policy sources',' 份政策资料')+'  ·  '+D.uk_projects.length+t(' UK profiles',' 条英国档案');
 $('download').textContent='↓ '+t('Download data (.zip)','下载数据包 (.zip)');
 if(location.protocol==='file:')$('download').href='https://leoglory730.github.io/saf/database/saf-data.zip';
 for(const id of ['zh','en']){
  $(id).className=lang===id?'on':'';
  $(id).setAttribute('aria-pressed',String(lang===id));
  $(id).onclick=()=>{lang=id;render(true)}
 }
 function buttons(id,obj,active,fn){
  $(id).innerHTML='';
  for(const [k,v] of Object.entries(obj)){
   const button=document.createElement('button');button.textContent=v;
   button.className=k===active?'on':'';button.setAttribute('aria-pressed',String(k===active));
   button.onclick=()=>fn(k);$(id).appendChild(button)
  }
 }
 buttons('views',views,view,k=>{view=k;market=k==='lab'?(market==='all'?'EU':market):'all';render()});
 const options=countries();if(view==='lab')delete options.all;
 buttons('markets',view==='funding'||view==='scope'||view==='projects'||view==='data'?{}:options,market,k=>{market=k;render()});
 $('panel').innerHTML='';$('panel').oninput=null;$('db').innerHTML='';$('db').className=['changes','projects'].includes(view)?'comparisons':'card';
 if(view==='funding'){funding();table('uk_funding')}else if(view==='projects'){projects()}else if(view==='lab'){
  lab();table(({EU:'outcomes',UK:'rules',SG:'levy_windows',HK:'events'})[market])
 }else if(view==='changes'){comparisons()}
 else if(view==='history'){table('events');timeline()}
 else if(view==='scope'){table('list_changes');coverage()}
 else{
  $('panel').innerHTML='<div class="card"><h3>'+t('How to use this release','如何使用这个版本')+'</h3>'+hint(t('Read each rule with its status, years, denominator and source. A target, a proposed revision and a binding requirement have different effects. Dates are local calendar dates.','请同时查看规则状态、年份、分母与来源。政策目标、拟议修订和法定义务须分别处理。日期使用各地日历。'))+'<details><summary>'+t('Units, historical versions and limits','单位、历史版本与范围限制')+'</summary><div class="method">'+
  t('<p>Policy changes compare a named baseline with a later decision or publication. Count decision groups separately from individual clauses. The source date may be later than the event date.</p>','<p>政策变更以具体方案为基准，逐项对照后续决定或文件。请区分决策组与条款数，资料日期可能晚于事件日期。</p>')+
  t('<p>Values use percentage points where unit = pct. Missing cells do not mean zero. Annual minima and multi-year averages can bind together. A legal date, the release of a report and its observation year are different.</p><p>UK main and PtL obligations already enter the total. Do not add across denominators. Classify the HEFA cap against the main obligation. Pending and historical paths are separate alternatives. Singapore requires both date tests.</p><p>European airport and operator tables use annual reference lists. Match airports by ICAO and operators by CRCO. Do not infer the existence of a route by pairing them.</p>','<p>单位 pct 按百分数记录，2 表示 2%。空值不代表零。年度下限与跨期平均可能同时适用。法律生效日、统计发布日期和观察年须分开。</p><p>英国主项和 PtL 已计入总额，不应跨分母相加。HEFA 上限以主项为分母。待批和历史路径应单独分析。新加坡征费需要同时满足两项日期条件。</p><p>机场按 ICAO 代码、运营人按 CRCO 编号匹配。两张名录无法直接证明实际航线存在。</p>')+
  '</div></details><div class="refs"><a href="https://github.com/leoglory730/leoglory730.github.io/tree/main/saf/database">'+t('Methods & source files','方法说明与源文件')+'</a><a href="https://leoglory730.github.io/saf/database/archive/saf-data-0.4.1.zip">v0.4.1 ZIP</a><a href="https://leoglory730.github.io/saf/database/archive/saf-data-0.4.0.zip">v0.4.0 ZIP</a><a href="https://leoglory730.github.io/saf/database/archive/saf-data-0.3.0.zip">v0.3.0 ZIP</a><a href="https://leoglory730.github.io/saf/database/archive/saf-data-0.2.0.zip">v0.2.0 ZIP</a><a href="https://leoglory730.github.io/saf/database/archive/pilot-0.1.zip">'+t('Original pilot v0.1 (Chinese)','最初中文原型 v0.1')+'</a></div></div>';
  table(pick('table',Object.keys(tables()),'rules'))
 }
 if(saved){
  if($('table')){$('table').value=tab=saved.tab;$('filter').value=saved.filter}
  $('query').value=saved.q;updateRows();
  page=Math.min(saved.page,Math.max(0,Math.ceil(rows.length/batch())-1));pageRows()
 }
 $('footer').innerHTML='<div class="line"><a href="https://leoglory730.github.io/">Changmin Jiang</a><a href="https://github.com/leoglory730/leoglory730.github.io/tree/main/saf/database">GitHub ↗</a></div>'+hint(t('Selected rules and official releases for four jurisdictions. Coverage is incomplete and has not been independently double-coded. Illustrations are separate from reported facts.','试行版只涵盖四个辖区的部分政策与官方数据，尚未逐条双人复核。模拟假设与报告事实分开保存。'));
 writeUrl()
}
render()
