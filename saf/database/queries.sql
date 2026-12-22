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
