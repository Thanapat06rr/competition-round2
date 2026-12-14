import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import {
  Package,
  Clock3,
  Timer,
  Wallet,
  Lightbulb,
  ArrowUpRight,
} from "lucide-react";
import Link from "next/link";
import { stats, group, type Row } from "./data";
export const fmt = (x: number | null, d = 0) =>
  x === null
    ? "—"
    : x.toLocaleString("en-US", {
        minimumFractionDigits: d,
        maximumFractionDigits: d,
      });
const months =
  "ม.ค. ก.พ. มี.ค. เม.ย. พ.ค. มิ.ย. ก.ค. ส.ค. ก.ย. ต.ค. พ.ย. ธ.ค.".split(" ");
const blue = "#3268ef",
  green = "#0ab394",
  orange = "#ff9752";
const axis = {
  tickLine: false,
  axisLine: false,
  fontSize: 12,
  stroke: "#728099",
};
const tip = { borderRadius: 10, border: "1px solid #dde5ef", fontSize: 13 };
export function Charts({ a, analysis }: { a: Row[]; analysis: boolean }) {
  const k = stats(a),
    monthly = group(a, "ship_date").map((g) => ({
      ...g,
      name: months[Number(g.name.slice(5)) - 1],
    }));
  const prov = group(a, "province").sort(
    (x, y) => Number(y.on_time_rate_pct) - Number(x.on_time_rate_pct),
  );
  const slices = [
    { name: "ตรงเวลา", value: k.on_time_shipments, fill: green },
    { name: "ล่าช้า", value: k.late_shipments, fill: orange },
  ];
  return (
    <>
      <div className="cards">
        {(
          [
            ["พัสดุทั้งหมด", "total_shipments", "ชิ้น", Package, blue],
            ["อัตราส่งตรงเวลา", "on_time_rate_pct", "%", Clock3, green],
            ["เวลาจัดส่งเฉลี่ย", "avg_delivery_hours", "ชม.", Timer, "#8656e8"],
            ["ต้นทุนจัดส่งรวม", "total_shipping_cost", "บาท", Wallet, "#ed872f"],
          ] as const
        ).map(([label, key, unit, Icon, color], i) => (
          <section key={key}>
            <div className="flex items-center gap-3 text-slate-600">
              <span
                className="rounded-xl p-2"
                style={{ background: color + "15", color }}
              >
                <Icon size={21} />
              </span>
              {label}
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <strong>{fmt(k[key], i ? 2 : 0)}</strong>
              {unit}
            </div>
            {monthly.length > 1 && (
              <svg
                viewBox="0 0 220 38"
                preserveAspectRatio="none"
                className="w-full h-9 mt-2"
                aria-label={label + "รายเดือน"}
              >
                <defs>
                  <linearGradient id={key} x2="0" y2="1">
                    <stop stopColor={color} stopOpacity=".2" />
                    <stop offset="1" stopColor={color} stopOpacity="0" />
                  </linearGradient>
                </defs>
                {(() => {
                  const v = monthly.map((g) => Number(g[key])),
                    min = Math.min(...v),
                    range = Math.max(...v) - min || 1;
                  const path = v
                    .map(
                      (x, j) =>
                        (j ? "L" : "M") +
                        (j * 220) / (v.length - 1) +
                        " " +
                        (32 - (27 * (x - min)) / range),
                    )
                    .join(" ");
                  return (
                    <>
                      <path
                        d={path + " L220 38 H0 Z"}
                        fill={"url(#" + key + ")"}
                      />
                      <path
                        d={path}
                        fill="none"
                        stroke={color}
                        strokeWidth="2"
                        strokeLinejoin="round"
                      />
                    </>
                  );
                })()}
              </svg>
            )}
          </section>
        ))}
      </div>
      {!a.length ? (
        <section>ไม่พบข้อมูล ลองล้างตัวกรองหรือเปลี่ยนช่วงวันที่</section>
      ) : (
        <>
          <div className="plots">
            <section>
              <h2>แนวโน้มการจัดส่งรายเดือน</h2>
              <p>
                <i style={{ background: blue }} />
                จำนวนพัสดุ (ชิ้น)
              </p>
              <ResponsiveContainer width="100%" height={245} minWidth={0}>
                <AreaChart
                  data={monthly}
                  margin={{ top: 16, right: 16, left: -12, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="shade" x2="0" y2="1">
                      <stop stopColor={blue} stopOpacity=".25" />
                      <stop offset="1" stopColor={blue} stopOpacity=".015" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    vertical={false}
                    strokeDasharray="4 4"
                    stroke="#e1e8f2"
                  />
                  <XAxis {...axis} dataKey="name" dy={8} />
                  <YAxis {...axis} allowDecimals={false} />
                  <Tooltip contentStyle={tip} />
                  <Area
                    isAnimationActive={false}
                    type="monotone"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "white", strokeWidth: 2 }}
                    stroke={blue}
                    fill="url(#shade)"
                    dataKey="total_shipments"
                    name="พัสดุ"
                    unit=" ชิ้น"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </section>
            <section>
              <h2>สัดส่วนการจัดส่ง</h2>
              <div className="relative">
                <ResponsiveContainer width="100%" height={190} minWidth={0}>
                  <PieChart>
                    <Pie
                      data={slices}
                      dataKey="value"
                      innerRadius={64}
                      outerRadius={85}
                      startAngle={90}
                      endAngle={-270}
                      isAnimationActive={false}
                    />
                    <Tooltip
                      contentStyle={tip}
                      formatter={(v) => String(v) + " ชิ้น"}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 pointer-events-none grid place-content-center text-center">
                  <strong>{fmt(k.on_time_rate_pct, 2)}%</strong>ตรงเวลา
                </div>
              </div>
              {slices.map((s) => (
                <div className="flex gap-3 mt-2" key={s.name}>
                  <span className="mr-auto">
                    <i style={{ background: s.fill }} />
                    {s.name}
                  </span>
                  {fmt(s.value)} ชิ้น{" "}
                  <b>
                    {fmt(
                      Math.floor(
                        (20000 * s.value + a.length) / (2 * a.length),
                      ) / 100,
                      2,
                    )}
                    %
                  </b>
                </div>
              ))}
            </section>
          </div>
          {analysis ? (
            <>
              <section>
                <h2>จำนวนพัสดุแยกตามจังหวัด (ชิ้น)</h2>
                <ResponsiveContainer width="100%" height={280} minWidth={0}>
                  <BarChart data={prov} layout="vertical">
                    <XAxis type="number" {...axis} allowDecimals={false} />
                    <YAxis
                      type="category"
                      width={95}
                      dataKey="name"
                      {...axis}
                    />
                    <Tooltip contentStyle={tip} />
                    <Legend />
                    <Bar
                      dataKey="on_time_shipments"
                      name="ตรงเวลา"
                      stackId="a"
                      fill={green}
                    />
                    <Bar
                      dataKey="late_shipments"
                      name="ล่าช้า"
                      stackId="a"
                      fill={orange}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </section>
              {(["service_type", "province"] as const).map((key) => (
                <section key={key}>
                  <h2>เปรียบเทียบตาม{key === "province" ? "จังหวัด" : "บริการ"}</h2>
                  <div className="scroll">
                    <table>
                      <thead>
                        <tr>
                          {[
                            "กลุ่ม",
                            "ชิ้น",
                            "ตรงเวลา",
                            "ล่าช้า",
                            "ตรงเวลา (%)",
                            "ล่าช้า (%)",
                            "เฉลี่ย (ชม.)",
                            "ต้นทุน (บาท)",
                          ].map((x) => (
                            <th key={x}>{x}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {group(a, key).map((g) => (
                          <tr key={g.name}>
                            {[
                              g.name,
                              g.total_shipments,
                              g.on_time_shipments,
                              g.late_shipments,
                              fmt(g.on_time_rate_pct, 2),
                              fmt(
                                Math.floor(
                                  (20000 * g.late_shipments +
                                    g.total_shipments) /
                                    (2 * g.total_shipments),
                                ) / 100,
                                2,
                              ),
                              fmt(g.avg_delivery_hours, 2),
                              fmt(g.total_shipping_cost, 2),
                            ].map((v, i) => (
                              <td key={i}>{v}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              ))}
            </>
          ) : (
            <section className="flex gap-3 items-center flex-wrap">
              <Lightbulb color={blue} />
              <div className="mr-auto">
                <h2>ข้อค้นพบจากข้อมูลที่เลือก</h2>อัตราตรงเวลาสูงสุดในกลุ่มจังหวัดที่เลือก{" "}
                {prov
                  .filter(
                    (g) => g.on_time_rate_pct === prov[0].on_time_rate_pct,
                  )
                  .map((g) => g.name)
                  .join(", ")}{" "}
                ({fmt(prov[0].on_time_rate_pct, 2)}%)
              </div>
              <Link className="flex text-blue-600" href="/insights">
                ดูข้อค้นพบทั้งชุด <ArrowUpRight size={18} />
              </Link>
            </section>
          )}
        </>
      )}
    </>
  );
}
