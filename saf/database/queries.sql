-- Aggregate both windows before interpreting any project total.
SELECT project_key, project_name, sum(announced_gbp) AS allocation_gbp,
       sum(round(traced_gbp*100))/100.0 AS gross_gbp,
       sum(round(gap_gbp*100))/100.0 AS difference_gbp
FROM uk_funding GROUP BY project_key, project_name ORDER BY difference_gbp DESC;

-- Schedule announced by an information date. Vary this date to replay deferrals.
WITH known AS (
 SELECT *, ROW_NUMBER() OVER (PARTITION BY traffic ORDER BY known_from DESC) AS seq
 FROM levy_windows WHERE known_from <= '2026-05-01'
)
SELECT traffic, sales_from, departure_from, source_id
FROM known JOIN events USING (event_id) WHERE seq=1;

-- UK alternatives on exactly the same denominator.
SELECT version, status, metric, value, basis, locator FROM rules
WHERE instrument_id='UK-M' AND year_from=2030 AND basis='total_fuel';

-- Apply both types of minima. The historical proposal is a separate path.
SELECT metric, operator, year_from, year_to, value FROM rules
WHERE instrument_id='EU-S' AND status='enacted' AND metric='synthetic'
AND year_from<=2030 AND COALESCE(year_to,9999)>=2030;

-- Keep the observation year separate from the particular source vintage.
SELECT year, metric, value, unit, document_date, url FROM reported
WHERE market='EU' AND metric='saf_share' ORDER BY year;

-- Compare list snapshots, preserving uncertainty and struck-out rows.
SELECT kind, match_key, previous_status, current_status FROM list_changes
WHERE previous_status<>current_status ORDER BY kind, match_key;

-- Inspect policy status and baseline before counting a rollback.
SELECT market, decision_group, change_type, prior_stage, status, COUNT(*) AS comparisons
FROM policy_changes
WHERE change_type IN ('relaxed','deferred','not_selected','not_retained','ended','on_hold')
GROUP BY market, decision_group, change_type, prior_stage, status
ORDER BY market, decision_group;

-- Comparison baseline can reverse the sign for the same final law.
SELECT prior_stage, before_value, after_value, value_change, prior_url, url
FROM evidence_pairs WHERE market='EU' AND metric='saf_total_2050';

-- Separate changes to sales from changes to the first covered departure.
SELECT event_date, metric, before_date, after_date, days_shifted, status
FROM evidence_pairs WHERE market='SG' AND unit='date' ORDER BY event_date,metric;

-- A policy date may predate the linked evidence. Show both.
SELECT change_id, prior_date, prior_document_date, event_date, document_date, prior_url, url
FROM evidence_pairs WHERE prior_document_date>prior_date OR document_date>event_date;

-- This condition deliberately excludes drafts, consultations and pending amendments.
SELECT market, event_date, topic_en, topic_zh, prior_url, url
FROM evidence_pairs WHERE change_type='ended' AND prior_stage='in_force';

-- UK projects with reported changes to timing, scale or exit status
SELECT project_key, project_name, project_scope, topics, summary_en, summary_zh
FROM uk_projects WHERE topics LIKE '%timing%' OR topics LIKE '%scale%' OR topics LIKE '%exit%';
-- Source dates are document dates and may be incomplete
SELECT project_key, source_date, issuer, title, url FROM uk_project_evidence
WHERE project_name LIKE '%DRAGON%' ORDER BY project_key,source_date IS NULL,source_date;


-- One record per award even when several documents are cited
SELECT f.project_name, f.gap_gbp, c.summary_en, c.limit_zh,
 (SELECT count(*) FROM uk_filings s WHERE s.funding_key=c.funding_key) AS citations
FROM uk_finance c JOIN uk_funding f USING(funding_key) ORDER BY f.gap_gbp DESC;
