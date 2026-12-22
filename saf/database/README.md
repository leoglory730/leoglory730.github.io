# Global SAF Policy Database · 全球可持续航空燃料政策数据库

[English](https://leoglory730.github.io/saf/database/?lang=en) · [中文](https://leoglory730.github.io/saf/database/?lang=zh) · [Download / 下载](https://leoglory730.github.io/saf/database/saf-data.zip) · [Research programme](https://leoglory730.github.io/saf/)

This research pilot follows sustainable aviation fuel (SAF) policies in the European Union, the United Kingdom, Singapore and Hong Kong. It records official rules, changes in policy, the entities appearing on regulatory lists and selected reported outcomes. The illustrative calculations are separate from the evidence tables. Coverage is selective, with no independent double coding to date.

本试行版收录欧盟、英国、新加坡和中国香港的部分可持续航空燃料政策、历史变化、适用名录及实施结果。情景参数和计算结果不会写入官方数据表。尚未完成独立双人复核。引用时请同时注明数据库版本和原始文件。

## Release 0.6.0 · 2026-12-23

[Six cases](https://leoglory730.github.io/saf/database/?lang=en&view=funding) · [六项核查](https://leoglory730.github.io/saf/database/?lang=zh&view=funding) · [Sources / 来源](data/uk_filings.csv) · [v0.5.0 ZIP](archive/saf-data-0.5.0.zip)

Six awards account for £34,504,868.12 of the £34,543,544.04 reconstructed difference. **uk_finance** summarises company disclosures and their limits. **uk_filings** links 30 citations to accounts, securities filings, company registers, statements and grant rules. Use funding_key to join to **uk_funding** and project_key for project histories. Aggregate spending before joining multiple citations. Company numbers are eight-character strings. Dates refer to publication or filing where known. Blank dates include live registers. PDF references count from the cover. Registry links provide an alternative to the PDF. The original spending series and its August 2026 endpoint are unchanged.

Funding conditions vary by agreement. Under the [second window rules](https://www.ricardo.com/media/qoflif2j/aff-guidance-v31-window-2.pdf#page=17), the annual limit, eligible expenditure and milestone evidence matter for payment. Company income, debt, share issues and impairment cannot be netted against grant spending. For none of the six did we find a final government statement of project-level net payments and adjustments. Blank or unobserved values do not imply zero.

六项差额共 34,504,868.12 英镑。**uk_finance** 列企业披露与证据边界，**uk_filings** 收录 30 条逐项引用，涵盖财报、证券披露、企业注册信息、公告与资助规则。funding_key 连接资助表，project_key 连接项目史。一个项目有多条引用，汇总支出请先按资助编号去重。公司注册号保留八位文本。日期为已知备案或发布日期，动态名册等可留空。页码从 PDF 封面起计，原件打不开时可按编号查备案目录。支出序列沿用原口径，月表截至 2026 年 8 月。

合同条件因项目而异。第二轮拨款取决于年度额度、合格成本及里程碑证明。企业收入、负债、增资和股权减值均不能直接冲抵政府支出。六项均未找到可确认最终净拨付与调整的政府结算单。缺失不代表零。

## Release 0.5.0 · 2026-12-22

[UK funding](https://leoglory730.github.io/saf/database/?lang=en&view=funding) · [英国资助](https://leoglory730.github.io/saf/database/?lang=zh&view=funding) · [Awards / 逐项金额](https://questions-statements.parliament.uk/written-questions/detail/2024-04-22/23052) · [Spend / 支出答复](https://questions-statements.parliament.uk/written-questions/detail/2026-06-22/11739/) · [v0.4.1 ZIP](archive/saf-data-0.4.1.zip)

The UK Department for Transport reported £135m allocated and £101m spent in Advanced Fuels Fund windows 1–2. Parliament gives a detailed allocation of £135,269,052. Across 80 rows in monthly DfT spending files, £100,725,507.96 can be matched to 14 awards for 13 profiles. The resulting £34,543,544.04 is a reconstruction. The two official totals are rounded independently. Project-level differences do not establish money withdrawn, returned or lost.

英国交通部公布前两轮先进燃料基金合计分配约 1.35 亿英镑、支出约 1.01 亿英镑。按议会明细合计 135,269,052 英镑，按月度支出表匹配 80 条、100,725,507.96 英镑。两项相减为 34,543,544.04 英镑。官方两项总额分别取整。逐项差额不能直接认定为撤资、退还或损失。

* **uk_funding** has one row per window and award. Join to uk_projects by project_key. Sum both windows for Lighthouse. announced_gbp is the parliamentary award. traced_gbp counts gross rows labelled AFF, matched on supplier, project and milestone sequence. gap_gbp is the signed difference. entries counts source rows. first_spend and last_spend delimit observed posting dates. periods lists distinct source months, separated by spaces. The table excludes other schemes and window 3.
* **uk_months** maps each month from December 2022 through August 2026 to the DfT publication, CSV, first publication date and version date. The £25,000 disclosure threshold, ambiguous labels, potential duplication and partner payments limit coverage. A posting date need not equal a bank receipt or a milestone date. No grant closeout is inferred. Search the linked files for AFF and the relevant project or recipient, including Alfanar, Fulcrum, Nova and Arcadia. See row notes.

**uk_funding** 按项目和轮次记录，以 project_key 连接项目档案。Lighthouse 需合并两轮。依次列出议会分配额、匹配支出毛额、两者之差、记录数及首末记账日。按 AFF 标签、收款主体、项目名与里程碑顺序核对。periods 按空格分隔，对应 **uk_months** 中 2022 年 12 月至 2026 年 8 月的英国交通部月报、CSV、首发日和版本日期。其他计划和第三轮另计。披露门槛、名称不一致、可能重复或合作方代收均会影响差额。记账时间不等同于到账或验收时间。相关疑点见逐行备注。

## Release 0.4.1 · 2026-12-22

[UK projects](https://leoglory730.github.io/saf/database/?lang=en&view=projects) · [项目沿革](https://leoglory730.github.io/saf/database/?lang=zh&view=projects) · [进度与参与方变动等](https://leoglory730.github.io/saf/database/?lang=zh&view=projects&topic=focus) · [v0.4.0 ZIP](https://leoglory730.github.io/saf/database/archive/saf-data-0.4.0.zip)

The UK collection now has 41 profiles, 81 sources and 128 project–source links. This update adds Craigmore in Northern Ireland and expands coverage of early-stage projects and technical milestones. All prior identifiers are retained. The 19 commercial profiles include proposed, reworked and suspended plans. A further 15 cover research or demonstration, five cover studies or site selection and two cover upstream supply. Use the profiles to locate evidence. These counts do not measure installed plants or independent investment decisions.

英国部分现有 41 条档案、81 条来源和 128 条引用关系。新增北爱尔兰 Craigmore，补充多项早期工程与研发进展，保留已有编号。19 条商业档案包括拟建、改造及搁置方案，另有 15 条研发或示范、5 条研究或选址、2 条上游配套。这些数字不代表已建成工厂或独立投资决定的数量。表结构与解读方法沿用下方说明。

Craigmore illustrates why dates and output definitions matter. Early reports described a biofuel plant opening. Later materials refer to SAF operations and certification steps. Neither the volume difference nor the dates alone establish a cut to final SAF capacity.

Craigmore 早期资料讨论生物燃料厂开放，后续资料涉及 SAF 运营及认证进度。不可将不同产品的体积差直接当作航空燃料产能削减。


## Release 0.4.0 · 2026-12-22

[UK project histories](https://leoglory730.github.io/saf/database/?lang=en&view=projects) · [英国项目沿革](https://leoglory730.github.io/saf/database/?lang=zh&view=projects) · [计划调整及参与方变化](https://leoglory730.github.io/saf/database/?lang=zh&view=projects&topic=focus) · [v0.3.0 ZIP](https://leoglory730.github.io/saf/database/archive/saf-data-0.3.0.zip)

The UK collection covers 40 profiles and 71 source records linked by 115 citations. It starts with the Green Fuels, Green Skies competition and three Advanced Fuels Fund windows. It adds historical proposals, refinery production, demonstrators and associated upstream suppliers identified in corporate reports, planning decisions, official documents and trade coverage. Overseas production for UK buyers alone is outside scope. This is a selective, retrospective collection. Some sources give earlier history. Neither a complete census nor a dated panel of information available to investors can be inferred from these summaries.

英国部分收录 40 条档案、71 条来源和 115 条引用关系。以 Green Fuels, Green Skies 和三轮 Advanced Fuels Fund 名单为起点，从年报、规划决定、政府文件和行业报道补入早期项目、炼厂、试验装置及相关上游。单纯向英国供货的境外工厂不在范围内。公开摘要按截至本版的资料回溯整理，未逐项还原历史时点的信息集，覆盖仍有缺口。

| File or view / 表与视图 | Use / 用法 |
|---|---|
| [uk_projects.csv](data/uk_projects.csv) | One profile per proposal, stage or facility. Stable project_key, site or developer location, scope, topics, bilingual summaries and space-separated evidence_keys. 每条对应一个方案、环节或设施。编号固定，标题可随新证据完善。 |
| [uk_evidence.csv](data/uk_evidence.csv) | Source register. source_date can be a day, a month or blank. 资料日期保留日、月或空值，不能代替实际事件日期。 |
| [uk_links.csv](data/uk_links.csv) | One project–source link per row. 每条为一对档案与来源编号。 |
| uk_project_evidence | SQLite view joining profiles to source metadata. 关联项目和来源的视图。 |

**Reading a profile / 如何读档案**

- Scope describes intended scale or function. Commercial includes planned projects. A reported operating milestone can refer to equipment only. A single programme can involve multiple sites, stages and sponsors. Never sum profiles as plant counts or capacities.
- Topics are non-exclusive. Timing, scale, scope, supply, partner and exit track different changes. The focus filter includes all six. Check the original milestones and the products covered. Capture equipment, pilot operation, full output and contracted supply have different meanings.
- The GreenSky sources differ on cancellation versus suspension. A sponsor insolvency does not establish a UK exit. Missing updates do not establish failure. Financial announcements do not establish disbursement.
- 项目范围反映计划规模或功能。商业档案也收录拟建方案，设备启动不代表整厂投运。不同版本、上下游及同一计划的不同厂址可能分列，不能汇总为独立工厂数或总产能。
- 标签可重叠。重点筛选涵盖进度、规模、方案、供货、参与方及退出报道。核对技术路线、产品口径和里程碑后再比较年份与产量。
- GreenSky 的来源分别使用取消和搁置两种表述。母公司破产、披露中断与项目退出分开处理。公告金额不能代替实际拨付。

Keep UK profile IDs and evidence IDs stable across releases. Append new identifiers, maintain the link table and update evidence_keys together. Retain the previous release for comparison. Project sources have their own register, separate from the policy tables.

后续更新沿用项目及资料编号，新增资料同步追加关联表和 evidence_keys。保留各版快照。项目来源与政策来源分表维护。


## Release 0.3.0 · 2026-12-22

[Policy changes](https://leoglory730.github.io/saf/database/?lang=en&view=changes) · [政策变更](https://leoglory730.github.io/saf/database/?lang=zh&view=changes) · [放宽、延期、搁置与退出](https://leoglory730.github.io/saf/database/?lang=zh&view=changes&kind=focus) · [时间线](https://leoglory730.github.io/saf/database/?lang=zh&view=history) · [v0.2.0 ZIP](https://leoglory730.github.io/saf/database/archive/saf-data-0.2.0.zip)

The release contains 122 dated events, 82 paired comparisons, 200 rule records and 97 official sources. The comparisons are grouped into 25 sets of related decisions or publications. The same document can change several clauses. The number of rows does not measure the number of independent policy shocks.

本版包含 122 个事件、82 条条款对照、200 条规则记录和 97 份官方资料。将同一轮决定或文件中的关联对照归入 25 组。各组可涉及多个年份、交通类型、比较基准或条款。做事件研究前仍须核对信息首次公开日和政策之间的关联。

| Jurisdiction / 辖区 | First record / 起点 | Events / 事件 | Comparisons / 对照 | Sources / 资料 | Main series / 主要范围 |
|---|---|---:|---:|---:|---|
| EU / 欧盟 | 2011 | 31 | 33 | 25 | Flightpath, ReFuelEU drafts, scope, synthetic floors, flexibility, ETS / 自愿路线图、立法版本、范围、合成燃料、灵活履约和碳配额 |
| UK / 英国 | 2018-04 | 40 | 29 | 31 | RTFO transition, mandate, producer contracts, ETS / 原有激励退出、独立义务、生产商合同和碳市场 |
| Singapore / 新加坡 | 2021-11 | 27 | 14 | 22 | Changi pilots, target, levy, SAFCo / 樟宜试点、目标、客货征费和集中采购 |
| Hong Kong / 中国香港 | 2022-03 | 24 | 6 | 19 | Early fuel deliveries, consumption targets, infrastructure / 早期用油、使用目标和设施进度 |

### How to read the comparisons / 如何解释对照

- **EU** · Search for `saf_total_2050`. The same final 70% is 7 percentage points above the Commission proposal and 15 points below Parliament’s negotiating position. The Council's position is in `rules`. E25 Figure 1 resolves the repeated 2040 label in the E15 summary. In the 2022 positions, year bounds mark selected checkpoints. The 2030 synthetic annual floor and period average must be read together.
- **UK** · Search for `min_ghg_saving` in the UK comparisons. The consultation anticipated at least 60%, the first response favoured 50% and the launch threshold was 40%. For the December 2026 package, keep `pending_approval` separate from the legal path. HEFA is capped as a share of the main obligation. A higher cap eases the restriction. Use the same denominator when comparing PtL obligations.
- **Singapore** · A single deferral can affect ticket sales and departures, separately for passengers and cargo. Use `levy_windows` to reconstruct the timetable at each announcement. An early indicative cost cannot identify a fall in the amount actually charged.
- **Hong Kong** · The upper endpoint of the 2030 range rose from 2% to 3%. The 1% lower endpoint remained. The 2028 milestone concerns a study. The series does not establish a binding company obligation or a cancellation.

欧盟 2050 年的 70% 相对欧委会提案高 7 个百分点，相对议会立场低 15 个百分点。E15 摘要中重复出现 2040 年，2045 年数据以 E25 图一为准。议会及理事会路径按节点年收录。合成燃料的年度下限与期间平均须同时看。

英国最低减排率先后经历首轮咨询预期至少 60%、首轮回应倾向 50%、启动时采用 40%。2026 年 12 月拟议调整仍待批准。HEFA 上限以主项为分母，上限提高意味着限制放宽。新加坡销售和离港日期分别变化，客货运分列。香港目标区间仅上端从 2% 升至 3%，2028 年是研究期限。现有材料不足以认定香港已经撤销过法定义务。

### Change codes / 变更编码

| Code | Interpretation | 判定口径 |
|---|---|---|
| `relaxed` | A less restrictive term relative to the named baseline | 相对列明基准放宽，须另看基准是否生效 |
| `deferred` | Later date or documented delay | 时间推迟，含起草、评估及实施，须区分对象 |
| `not_selected` | Screened out or another option chosen | 初评排除、明确否决或落选，含参与者建议 |
| `not_retained` | A negotiating term omitted or narrowed in final legislation | 谈判主张未获保留或范围缩小 |
| `ended` | A previously operating support route ceased | 已经运行的支持渠道终止，替代制度可同时启动 |
| `on_hold` | Intervention deferred with work continuing | 暂缓介入，后续研究仍在继续 |
| `review` | Review or future design work | 评估或后续设计，尚不能据此认定已实施 |
| `strengthened` · `unchanged` | Higher ambition, coverage or stringency, or no change | 提高目标、扩大覆盖或收紧要求，以及维持不变 |
| `redesigned` · `clarified` · `estimate_revised` | Changed structure, clarification or new cost estimate | 调整设计、明确口径或修订估算 |

The “Easing, delays & dropped options” filter includes the first six codes. A wide filter helps discovery. To study a particular outcome, narrow it by `prior_stage` and `status`. `rejected` identifies an explicit refusal, `screened_out` an early screen and `not_chosen` an alternative passed over. `not_retained` describes a comparison of texts. `pending_approval` identifies a proposal. `superseded` marks an interim schedule. Changes in a numeric parameter do not by themselves establish changes in emissions or welfare.

“只看放宽、延期、搁置与退出”合并表中前六类，用来发现线索。正式分析请按原方案阶段和结果状态再筛。明确否决、初评排除和其他方案胜出分别用 `rejected`、`screened_out`、`not_chosen`。文本对照不能证明某项立场曾经执行。待批和已被替代的过渡安排均单列。参数变化不能直接推出排放和福利变化。

### Evidence and time / 证据和日期

`policy_changes` stores a stable `change_id`, a `decision_group`, the baseline and outcome event IDs, stages, dates, source IDs, locators, bilingual summaries and interpretation. Join `prior_event_id` and `event_id` to `events` separately. The baseline and outcome may share a document or date when an assessment lists both an option and its disposition. For retrospective accounts the date identifies the documented milestone, which can differ from when an option was first discussed. For example, B2 reproduces the UK base path and a later proposal in parallel.

Use the SQLite view `evidence_pairs` for direct URLs, source dates, signed arithmetic differences and elapsed calendar days. Percentage changes in `value_change` are percentage points. For a schedule change use `before_date` and `after_date`, independently of the announcement dates. Event and source dates preserve precision as YYYY, YYYY-MM or YYYY-MM-DD. A timeline cutoff includes partial dates only after the entire period has elapsed. Missing evidence is left blank. Official source titles may be abbreviated or translated.

`policy_changes` 以稳定编号连接前后两端的事件、来源和原文位置。评估文件同时列出方案和结论时，两端可能同日同源。后发材料回溯早期方案时，日期对应可确认的节点，实际提出时间可能更早。例如 B2 在同一份指南中并列英国既定与拟议路径。

SQLite 视图 `evidence_pairs` 提供双侧链接、文件日期、新值减原值及推迟天数。百分数差的单位是百分点。公告日期与适用日期分别记录。只知年、月的事件和资料保留原精度，时间线在整段时间结束后纳入该条。资料标题有缩写和译名。缺失不等于零，未检索到后续文件也不构成放弃证据。

The review prioritises public consultations, official alternatives, legislative texts, decisions and implementation notices through 22 December 2026. Coverage excludes most domestic EU member-state measures, private contract histories, project-level funding decisions and unpublished deliberations. It does not establish exhaustive coverage or causal identification.

本次追溯截至 2026 年 12 月 22 日，优先使用公开咨询、官方备选方案、立法文本、政策回应及实施公告。未穷尽欧盟成员国国内措施、企业合同、逐个项目资助及非公开讨论。

## Previous release 0.2.0 · 2026-12-22

- Compare the 2021 EU proposal with the enacted schedule, or the UK base path with changes pending parliamentary approval. Check both sale and departure dates for the Singapore levy. The Hong Kong study deadline is separate from the target year.
- The timeline covers selected events since 2021. Its filter uses event dates. A later source may document earlier events. This filter alone cannot reconstruct market expectations at a historical date.
- Compare 2025 and 2026 airport or operator lists under ReFuelEU Aviation. Use the reporting year, not the file publication year. Search for Hainan Airlines using CRCO 29980 or Cathay Pacific using 5800. A match does not establish fuel uplift, flight activity or compliance.
- The [original Chinese pilot](archive/pilot-0.1.zip) preserves the two original files. The archive is a historical snapshot.

本版加入双语数据、2021 年起的关键事件、欧盟早期提案和 2024 年实施前基线。时间线以事件发生日筛选。后发资料可以追溯早期事件，不能据此推断当时企业掌握的全部信息。新加坡征费时间表可按公告时点还原。英国待批路径与既定路径并列。香港强制机制研究截止日与目标年份分列。

欧盟机场表按报告年和 ICAO 四字码连接，运营人表按报告年和 CRCO 编号连接。海航可查 29980，国泰可查 5800。需再结合实际航班和适用条件识别航线暴露程度，不能把两个名录的笛卡尔积作为航线样本。历史中文原型保存在 archive 目录。

## Tables / 数据表

Each table's first column is its primary key. In the download, CSV and SQLite contain the same rows. The site exports every matching row in both languages, even when only one page of results is visible. Use text imports for identifiers. Prose fields use paired language columns. The English or coded basis column retains the key `basis`, with `basis_zh` for Chinese. Operator names and states retain published wording with minor transcription corrections.

每表首列为主键。下载包内 CSV 与 SQLite 行数一致。网页按当前条件导出全部匹配记录，包含双语字段。编号按文本导入。英文或编码口径为 `basis`，中文为 `basis_zh`。运营人名称及所属地保留原文，个别识别错误已修正。

| Table | Unit and use | 记录单位与用法 |
|---|---|---|
| instruments | One policy mechanism and its responsible actor | 政策工具、责任主体及履约方式 |
| rules | Version × metric × years × denominator. Filter status before aggregation | 规则版本、指标、年份及分母。先筛选状态再汇总 |
| events | Event date and source. Refer to the update log for earlier events | 事件日期和来源，区分宣布、通过、适用与发布 |
| levy_windows | A passenger or cargo schedule at each announcement. Join events by event_id | 新加坡各次公告的客货征费窗口，经事件编号查原文 |
| passenger_rates | SGD per local passenger by next stop and cabin. Premium economy uses the economy rate | 新加坡本地始发旅客下一站与舱位费率，超经并入经济舱 |
| outcomes | Year, population, unit, release type and available data cutoff | 观察年、统计范围、单位、统计版本和已知截止日 |
| airport_scope | Airport and reporting year, including flagged cases | 机场年度名录，含范围待确认项 |
| operator_scope | CRCO identifier and reporting year, with page reference | 运营人年度名录，含来源页码和原文划除标记 |
| policy_changes | Clause comparisons with baseline and outcome evidence, stages and status | 逐条前后方案对照、证据、阶段和结果状态 |
| list_changes | Derived union of keys across the two annual lists. Regenerated on build | 两年名录并集及前后状态，每次构建重新生成 |
| sources | Source URL, issuing institution, document date and date type | 来源网址、发布机构、文件日期与日期性质 |

### Interpretation / 口径

- `pct` uses percentage points. A stored 2 represents 2%. Year bounds are inclusive. Blank cells do not mean zero. An open end does not turn a target into an annual obligation. Source dates can be publication, update or making dates. Official links can change in place.
- EU annual synthetic minima sit inside the total and can coexist with a multi-year average. Pooling applies separately to each supplier’s own airport deliveries. A regulatory share is distinct from a count of airports receiving SAF.
- UK totals, main obligations and PtL components use two alternative denominators. Do not add across bases or paths. The source rounds totals separately. Only changed years of the proposed path are included. HEFA caps refer to the main obligation.
- Singapore's passenger example assumes a normal one-way ticket with passenger status already classified. It excludes reissues, special exemptions, business aviation and cargo rates. Scope 1 allocation and physical supply are distinct.
- Annual European Commission lists are informational. `not_listed` means missing from that snapshot. `struck_out` preserves a crossed-out source row. Neither establishes legal exemption. `listed_uncertain` flags LEAM in 2026. Totals exclude struck-out rows and include uncertain entries. European Commission airport lists are dated 2025-12-03 and 2026-12-15. Operator PDFs show updates of 2025-06-30 and 2026-12-15. These snapshots are not opening-year information sets. CRCO names can change. List totals may differ from the reporting population used by EASA.
- Country labels follow the issuing institution. Each source ID links to a primary document. Consult the indicated article, annex, table or page for precise scope and exemptions.

百分数按 2 表示 2% 记录，起止年都包含，空值不等于零。目标不得自动外推为法定义务。欧盟合成燃料的年度下限与跨年平均可以同时约束，合成燃料已计入总份额。英国同一义务的两种分母不能相加，合计按公布值独立取整。拟议路径只收变动年份。新加坡算例仅适用于已知旅客身份的普通单程客票，未模拟特殊豁免、退改签、通航公务机和货运费率。

欧委会名录仅供参考。未列名或原文划除不等于法律豁免。汇总排除原文划除项，含 2026 年 LEAM 待确认项。机场表和运营人表采用文件载明的各期更新版本，不能用作年初已知样本。监管名录人数与 EASA 实际申报统计分母可能不同。原文网址可能更新，使用前请核对文件日期及页码。

## Maintaining a release / 维护与复现

1. Add a source and record its date type. Append a stable ID for each new rule or event. Retain old versions. Keep provisional statistics distinct from final figures. For a comparison, link both events and sources, assign a decision group and explain any revised scope. Populate both languages for narrative fields. Keep unpublished or restricted data out of this public directory.
2. Update `release.json` and this changelog. For a new annual list, add the source and rows, update the two comparison years and the source links in `web/app.js`. For a new jurisdiction also add its labels and examples. Revise any dated editorial text and its tests when changing the featured facts.
3. From this directory run `python3 tools/build.py` with Python 3.10+ and `node tools/test.mjs` with Node 20+. The build uses standard libraries only and checks joins, units, dates and policy arithmetic. Review generated `index.html` and `saf-data.zip` together before committing. Use the [example SQL](queries.sql) with the bundled SQLite file. The generated index works offline. External links and the full download require a connection.

更新时先登记来源和日期性质，再追加规则和事件。旧版本、初步值和最终值分别保存。更改发布版本、比较年份或重点政策时同步更新说明、页面引用和测试。按上述命令生成网页及下载包。公开目录仅用于可公开的数据。GitHub 提交保留修改历史，更新须重新核对来源并提交。

**Suggested citation / 建议引用**　Global SAF Policy Database, research pilot v0.6.0, 23 December 2026, Changmin Jiang, [project page](https://leoglory730.github.io/saf/database/). Cite the relevant original sources alongside this release.
