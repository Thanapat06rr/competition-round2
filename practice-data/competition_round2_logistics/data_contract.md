# Data contract — logistics-mock-1

ข้อมูลจำลองการจัดส่งพัสดุที่ส่งสำเร็จแล้วในภาคอีสาน 6 จังหวัด ไม่ใช่ข้อมูลจริง ไม่มีข้อมูลส่วนบุคคล

## Source of truth
- `dashboard_data.json`: JSON array, one row per unique shipment_id. Use for every live KPI, chart, table, and CSV export.
- `cleaned_data.csv`: same cleaned rows. `raw_data.csv` is the original input. `cleaning_log.csv` lists removed source rows (header is row 1).
- `kpi.json` and `verification_report.json`: independent reference values, not live KPI inputs. `status: reference_only` is not a website PASS.
- `insights.json`: full-dataset static findings; label scope clearly. `quality_report.json`: cleaning counts. `data_dictionary.csv`: schema.
- `reproduce.py`: Python + pandas; run from extracted folder using `python reproduce.py` to regenerate cleaned CSV, JSON and cleaning log and print KPI references. No network needed once pandas installed.

## KPI formulas
- total_shipments = count of rows (unique shipment_id)
- on_time_shipments = count of on_time == true; on_time means delivery_hours <= target_hours
- late_shipments = total_shipments - on_time_shipments
- on_time_rate_pct = 100 * on_time_shipments / total_shipments
- avg_delivery_hours = sum(delivery_hours) / total_shipments
- total_shipping_cost = sum(shipping_cost), THB; sum integer satang then divide by 100
- Round displayed rate and average to 2 decimals (half up); calculate from underlying rows, not rounded group values. Empty results: counts and total cost 0, rate and average null (display —).

## UI requirements
- Filter by inclusive ship_date range, province and service_type. AND across dimensions, OR within multi-select dimension. Empty selection means all. Search by shipment_id/province/service_type if offered; apply same search to all live outputs or label table-only search explicitly.
- Suggested charts: monthly shipment counts, on-time rate by province, on-time vs late by service, total cost by province. Rate denominators must be group shipment counts. Do not sum percentages or averages.
- Export all filtered rows, not just current page, CSV UTF-8 BOM. Label dataset as mock. Do not imply shipping_cost is revenue.
- Verification: compute actual values from rows and compare with reference values (including filter cases); show differences and actual test status. Do not hardcode expected values as live KPIs.
- Keep raw input and cleaning logs outside public web directory. Publish only necessary synthetic files. No external services needed for data or chart rendering.
