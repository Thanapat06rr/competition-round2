import rows from "../practice-data/competition_round2_logistics/dashboard_data.json" with { type: "json" };
import ref from "../practice-data/competition_round2_logistics/kpi.json" with { type: "json" };
import report from "../practice-data/competition_round2_logistics/verification_report.json" with { type: "json" };
export { rows };
export type Row = (typeof rows)[number];
export type Filter = {
  province?: string[];
  service_type?: string[];
  date_from?: string;
  date_to?: string;
  q?: string;
};
export function filter(f: Filter) {
  const q = f.q?.trim().toLowerCase();
  return rows.filter(
    (r) =>
      (!f.date_from || r.ship_date >= f.date_from) &&
      (!f.date_to || r.ship_date <= f.date_to) &&
      (!f.province?.length || f.province.includes(r.province)) &&
      (!f.service_type?.length || f.service_type.includes(r.service_type)) &&
      (!q ||
        [r.shipment_id, r.province, r.service_type].some((x) =>
          x.toLowerCase().includes(q),
        )),
  );
}
export function stats(a: Row[]) {
  let t = 0,
    h = 0,
    c = 0;
  for (const r of a) {
    t += Number(r.delivery_hours <= r.target_hours);
    h += r.delivery_hours;
    c += Math.round(r.shipping_cost * 100);
  }
  const n = a.length,
    round = (x: number) =>
      n ? Math.floor((200 * x + n) / (2 * n)) / 100 : null;
  return {
    total_shipments: n,
    on_time_shipments: t,
    late_shipments: n - t,
    on_time_rate_pct: round(t * 100),
    avg_delivery_hours: round(h),
    total_shipping_cost: c / 100,
  };
}
export const metrics = [
  "จำนวนพัสดุ",
  "ตรงเวลา",
  "ล่าช้า",
  "อัตราตรงเวลา (%)",
  "เวลาเฉลี่ย (ชม.)",
  "ต้นทุน (บาท)",
];
export function group(
  a: Row[],
  key: "ship_date" | "province" | "service_type",
) {
  const map = new Map<string, Row[]>();
  for (const r of a) {
    const k = key === "ship_date" ? r[key].slice(0, 7) : r[key];
    if (!map.has(k)) map.set(k, []);
    map.get(k)!.push(r);
  }
  return [...map.keys()]
    .sort()
    .map((name) => ({ name, ...stats(map.get(name)!) }));
}
export const keys = Object.keys(rows[0]) as (keyof Row)[];
export function csv(a: Row[]) {
  return (
    "\uFEFF" +
    [
      keys.join(","),
      ...a.map((r) =>
        keys
          .map((k) => '"' + String(r[k]).replaceAll('"', '""') + '"')
          .join(","),
      ),
    ].join("\r\n")
  );
}
export function tests() {
  return [
    { id: "kpi.json", filters: {}, expected: ref.kpis },
    { id: "verification_report.json", filters: {}, expected: report.expected },
    ...report.filter_cases,
  ].map(({ id, filters, expected }) => {
    const actual = stats(filter(filters));
    return {
      id,
      filters,
      checks: (Object.keys(actual) as (keyof typeof actual)[]).map((key, i) => {
        const x = actual[key],
          y = expected[key],
          diff = x == null || y == null ? null : x - y;
        return {
          key,
          x,
          y,
          diff,
          status:
            y === undefined
              ? "NOT TESTED"
              : (
                    diff === null
                      ? x === y
                      : Math.abs(diff) <=
                        (i < 3
                          ? report.tolerance.counts
                          : report.tolerance.rounded_metrics)
                  )
                ? "PASS"
                : "FAIL",
        };
      }),
    };
  });
}
