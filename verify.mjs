import { rows, keys, stats, group, filter, csv, tests } from "./app/data.ts";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
const read = (f) =>
  fs.readFileSync("practice-data/competition_round2_logistics/" + f);
const m = JSON.parse(read("manifest.json"));
for (const [f, v] of Object.entries(m.files))
  assert.equal(createHash("sha256").update(read(f)).digest("hex"), v.sha256, f);
assert.equal(rows.length, m.rows);
assert.equal(new Set(rows.map((r) => r[m.primary_key])).size, m.rows);
const lines = (f) => read(f).toString().trim().split(/\r?\n/).slice(1);
assert.equal(lines("raw_data.csv").length, m.raw_rows);
const clean = lines("cleaned_data.csv");
assert.equal(clean.length, rows.length);
rows.forEach((r, i) => {
  assert.deepEqual(Object.keys(r), keys);
  assert.equal(r.on_time, r.delivery_hours <= r.target_hours);
  assert.equal(r.target_hours, { ด่วน: 24, มาตรฐาน: 48 }[r.service_type]);
  assert.ok(
    Number.isInteger(r.delivery_hours) &&
      r.delivery_hours > 0 &&
      r.ship_date >= m.date_min &&
      r.ship_date <= m.date_max &&
      new Date(r.ship_date).toISOString().startsWith(r.ship_date),
  );
  const parts = clean[i].split(",");
  keys.forEach((k, j) => {
    const v = r[k];
    assert.equal(typeof v, j < 4 ? "string" : j === 8 ? "boolean" : "number");
    assert.equal(
      v,
      j < 4 ? parts[j] : j === 8 ? parts[j] === "True" : Number(parts[j]),
    );
  });
});
console.log("hashes, schema, cleaned CSV, PK PASS", stats(rows));
for (const t of tests()) {
  console.log(t.id, t.checks.map((c) => c.status).join(" "));
  if (t.checks.some((c) => c.status !== "PASS")) process.exitCode = 1;
}
const f = {
  province: ["มุกดาหาร", "นครพนม"],
  service_type: ["มาตรฐาน", "ด่วน"],
  date_from: m.date_min,
  date_to: m.date_min,
};
const a = filter(f);
assert.ok(a.length);
assert.deepEqual(
  a,
  rows.filter(
    (r) => r.ship_date === m.date_min && f.province.includes(r.province),
  ),
);
assert.deepEqual(filter({ q: "shp-00001" }), [rows[0]]);
assert.equal(csv(rows).charCodeAt(0), 65279);
assert.equal(csv(rows).split("\r\n").length, 1801);
for (const key of ["province", "ship_date", "service_type"])
  for (const list of [rows, a])
    assert.equal(
      group(list, key).reduce((s, g) => s + g.total_shipments, 0),
      list.length,
    );
console.log("multi, inclusive, search, CSV, groups PASS");
for (const { filters, id } of tests()) {
  const list = filter(filters);
  assert.equal(csv(list).split("\r\n").length, list.length + 1);
  for (const key of ["province", "ship_date", "service_type"]) {
    const groups = group(list, key);
    for (const { name, ...values } of groups) {
      const subset = list.filter((r) =>
        key === "ship_date"
          ? r.ship_date.slice(0, 7) === name
          : r[key] === name,
      );
      assert.deepEqual(values, stats(subset));
    }
    for (const field of [
      "total_shipments",
      "on_time_shipments",
      "late_shipments",
      "total_shipping_cost",
    ])
      assert.equal(
        groups.reduce((n, g) => n + g[field], 0),
        stats(list)[field],
      );
  }
  console.log(id, "groups + CSV count PASS");
}
