# Global SAF Policy Database · 全球可持续航空燃料政策数据库

[English](https://leoglory730.github.io/saf/database/?lang=en) · [中文](https://leoglory730.github.io/saf/database/?lang=zh) · [Download / 下载](https://leoglory730.github.io/saf/database/saf-data.zip) · [Research programme](https://leoglory730.github.io/saf/)

This research pilot follows sustainable aviation fuel (SAF) policies in the European Union, the United Kingdom, Singapore and Hong Kong. It records official rules, changes in policy, the entities appearing on regulatory lists and selected reported outcomes. The illustrative calculations are separate from the evidence tables. Coverage is selective, with no independent double coding to date.

本试行版收录欧盟、英国、新加坡和中国香港的部分可持续航空燃料政策、历史变化、适用名录及实施结果。情景参数和计算结果不会写入官方数据表。尚未完成独立双人复核。引用时请同时注明数据库版本和原始文件。

## Release 0.2.0 · 2026-12-22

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
| list_changes | Derived union of keys across the two annual lists. Regenerated on build | 两年名录并集及前后状态，每次构建重新生成 |
| sources | Source URL, issuing institution, document date and date type | 来源网址、发布机构、文件日期与日期性质 |

### Interpretation / 口径

- `pct` uses percentage points. A stored 2 represents 2%. Year bounds are inclusive. Blank cells do not mean zero. An open end does not turn a target into an annual obligation. Source dates can be publication, update or making dates. Official links can change in place.
- EU annual synthetic minima sit inside the total and can coexist with a multi-year average. Only one supplier can pool its own airport deliveries. A regulatory share is distinct from a count of airports receiving SAF.
- UK totals, main obligations and PtL components use two alternative denominators. Do not add across bases or paths. The source rounds totals separately. Only changed years of the proposed path are included. HEFA caps refer to the main obligation.
- Singapore's passenger example assumes a normal one-way ticket with passenger status already classified. It excludes reissues, special exemptions, business aviation and cargo rates. Scope 1 allocation and physical supply are distinct.
- Annual European Commission lists are informational. `not_listed` means missing from that snapshot. `struck_out` preserves a crossed-out source row. Neither establishes legal exemption. `listed_uncertain` flags LEAM in 2026. Totals exclude struck-out rows and include uncertain entries. European Commission airport lists are dated 2025-12-03 and 2026-12-15. Operator PDFs show updates of 2025-06-30 and 2026-12-15. These snapshots are not opening-year information sets. CRCO names can change. List totals may differ from the reporting population used by EASA.
- Country labels follow the issuing institution. Each source ID links to a primary document. Consult the indicated article, annex, table or page for precise scope and exemptions.

百分数按 2 表示 2% 记录，起止年都包含，空值不等于零。目标不得自动外推为法定义务。欧盟合成燃料的年度下限与跨年平均可以同时约束，合成燃料已计入总份额。英国同一义务的两种分母不能相加，合计按公布值独立取整。拟议路径只收变动年份。新加坡算例仅适用于已知旅客身份的普通单程客票，未模拟特殊豁免、退改签、通航公务机和货运费率。

欧委会名录仅供参考。未列名或原文划除不等于法律豁免。汇总排除原文划除项，含 2026 年 LEAM 待确认项。机场表和运营人表采用文件载明的各期更新版本，不能用作年初已知样本。监管名录人数与 EASA 实际申报统计分母可能不同。原文网址可能更新，使用前请核对文件日期及页码。

## Maintaining a release / 维护与复现

1. Add a source and record its date type. Append a stable ID for each new rule or event. Retain old versions. Keep provisional statistics distinct from final figures. Populate both languages for narrative fields. Keep unpublished or restricted data out of this public directory.
2. Update `release.json` and this changelog. For a new annual list, add the source and rows, update the two comparison years and the source links in `web/app.js`. For a new jurisdiction also add its labels and examples. Revise any dated editorial text and its tests when changing the featured facts.
3. From this directory run `python3 tools/build.py` with Python 3.10+ and `node tools/test.mjs` with Node 20+. The build uses standard libraries only and checks joins, units, dates and policy arithmetic. Review generated `index.html` and `saf-data.zip` together before committing. Use the [example SQL](queries.sql) with the bundled SQLite file. The generated index works offline. External links and the full download require a connection.

更新时先登记来源和日期性质，再追加规则和事件。旧版本、初步值和最终值分别保存。更改发布版本、比较年份或重点政策时同步更新说明、页面引用和测试。按上述命令生成网页及下载包。公开目录仅用于可公开的数据。GitHub 提交保留修改历史，更新须重新核对来源并提交。

**Suggested citation / 建议引用**　Global SAF Policy Database, research pilot v0.2.0, 22 December 2026, Changmin Jiang, [project page](https://leoglory730.github.io/saf/database/). Cite the relevant original sources alongside this release.
