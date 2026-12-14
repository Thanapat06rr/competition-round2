import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
} from "@tanstack/react-table";
import { ArrowDownUp, Download } from "lucide-react";
import { Button } from "./ui/button";
import { csv, keys, metrics, tests, type Row } from "./data";
import info from "../practice-data/competition_round2_logistics/insights.json";
import q from "../practice-data/competition_round2_logistics/quality_report.json";
import { fmt } from "./charts";
const labels = [
  "รหัสพัสดุ",
  "วันที่ส่ง",
  "จังหวัด",
  "บริการ",
  "กก.",
  "เป้า (ชม.)",
  "จริง (ชม.)",
  "ต้นทุน (บาท)",
  "สถานะ",
];
const columns = keys.map((accessorKey) => ({ accessorKey }));
export function Explorer({ a }: { a: Row[] }) {
  // TanStack provides a mutable table instance.
  // eslint-disable-next-line react-hooks/incompatible-library
  const t = useReactTable({
    data: a,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });
  function download() {
    const url = URL.createObjectURL(
      new Blob([csv(t.getSortedRowModel().rows.map((r) => r.original))], {
        type: "text/csv;charset=utf-8",
      }),
    );
    const el = document.createElement("a");
    el.href = url;
    el.download = "shipments.csv";
    el.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <section>
      <div className="flex flex-wrap justify-between items-center gap-2">
        <h2>พัสดุ {fmt(a.length)} รายการ</h2>
        <Button disabled={!a.length} onClick={download}>
          <Download />
          ดาวน์โหลด CSV
        </Button>
      </div>
      {!a.length ? (
        "ไม่พบข้อมูล"
      ) : (
        <>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {t.getFlatHeaders().map(({ column: c }, i) => (
                    <th key={c.id}>
                      <button
                        className="flex items-center gap-1"
                        onClick={c.getToggleSortingHandler()}
                      >
                        {labels[i]}
                        {c.getIsSorted() ? (
                          c.getIsSorted() === "asc" ? (
                            "↑"
                          ) : (
                            "↓"
                          )
                        ) : (
                          <ArrowDownUp size={13} />
                        )}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.getRowModel().rows.map(({ original: r }) => (
                  <tr key={r.shipment_id}>
                    {keys.map((k) => (
                      <td key={k}>
                        {k === "on_time" ? (
                          <span className={r.on_time ? "pass" : "fail"}>
                            {r.on_time ? "ตรงเวลา" : "ล่าช้า"}
                          </span>
                        ) : k === "shipping_cost" ? (
                          fmt(r[k], 2)
                        ) : (
                          r[k]
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex gap-3 mt-4 items-center justify-end">
            <Button
              variant="outline"
              disabled={!t.getCanPreviousPage()}
              onClick={() => t.previousPage()}
            >
              ก่อนหน้า
            </Button>
            หน้า {t.getState().pagination.pageIndex + 1} / {t.getPageCount()}
            <Button
              variant="outline"
              disabled={!t.getCanNextPage()}
              onClick={() => t.nextPage()}
            >
              ถัดไป
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
function Grid({ head, body }: { head: string[]; body: React.ReactNode[][] }) {
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function Reports({
  path,
  dictionary,
}: {
  path: string;
  dictionary: string[][];
}) {
  if (path === "insights")
    return (
      <>
        <p>{info.limitation} • insights.json</p>
        {info.insights.map((v, i) => (
          <section key={i}>
            <h2>
              <span className="text-blue-600">0{i + 1}　</span>
              {v.title}
            </h2>
            <div className="my-3 text-lg">{v.text}</div>
            <Grid
              head={["กลุ่ม", ...metrics]}
              body={(i
                ? Object.entries(v.evidence)
                : [["ทั้งหมด", v.evidence]]
              ).map(([name, e]) => [
                String(name),
                ...Object.values(e).map((x, j) =>
                  fmt(Number(x), j < 3 ? 0 : 2),
                ),
              ])}
            />
            <div className="bg-blue-50 rounded-lg p-3 mt-4">
              ข้อเสนอแนะ • {v.recommendation}
            </div>
          </section>
        ))}
      </>
    );
  if (path === "quality")
    return (
      <>
        <section>
          <h2>การทำความสะอาดข้อมูล • quality_report.json</h2>
          <Grid
            head={["รายการ", "ก่อน", "หลัง"]}
            body={[
              ["จำนวนแถว", q.raw_rows, q.cleaned_rows],
              ["แถวซ้ำ", q.duplicate_rows_before, q.duplicate_rows_after],
              ["ช่องว่าง", q.missing_cells_before, q.missing_cells_after],
            ]}
          />
        </section>
        <section>
          <h2>นำออก {q.removed_rows} รายการ</h2>
          <Grid
            head={["เหตุผล", "จำนวน"]}
            body={Object.entries(q.removals_by_reason).map(([k, v], i) => [
              [
                "ซ้ำทั้งแถว",
                "จังหวัดไม่ถูกต้องหรือว่าง",
                "เวลาจัดส่งไม่ถูกต้อง",
                "ต้นทุนไม่ถูกต้อง",
              ][i] +
                " · " +
                k,
              v,
            ])}
          />
          <p>
            1. ตัดแถวซ้ำก่อน　2. แยกรายการผิดเงื่อนไขโดยเก็บต้นฉบับไว้　3.
            คำนวณสถานะจากเวลาจริง ≤ เป้าหมาย
          </p>
        </section>
        <section>
          <h2>พจนานุกรมข้อมูล • data_dictionary.csv</h2>
          <Grid head={["ฟิลด์", "ชนิด", "คำอธิบาย", "หน่วย"]} body={dictionary} />
        </section>
        <p>
          ข้อมูลจำลองเฉพาะพัสดุที่จัดส่งสำเร็จ ไม่รวมรายการยกเลิกหรืออยู่ระหว่างทาง
          ใช้สรุปเหตุและผลหรือผลธุรกิจจริงไม่ได้
        </p>
      </>
    );
  return (
    <>
      <p>
        คำนวณจาก dashboard_data.json เทียบทั้งชุดและกรณีใน verification_report.json
        โดยไม่ใช้ตัวกรองบนหน้าจอ • ปัดอัตราและเวลาแบบ Half-up 2 ตำแหน่ง
      </p>
      {tests().map((t) => (
        <section key={t.id}>
          <h2>{t.id}</h2>
          <p>{Object.values(t.filters).join(" · ") || "ข้อมูลทั้งชุด"}</p>
          <Grid
            head={["ตัวชี้วัด", "อ้างอิง", "เว็บไซต์", "ส่วนต่าง", "ผล", "สูตร"]}
            body={t.checks.map(({ x, y, status, diff }, i) => [
              metrics[i],
              fmt(y, i < 3 ? 0 : 2),
              fmt(x, i < 3 ? 0 : 2),
              diff ?? "—",
              <b key="result" className={status === "PASS" ? "pass" : "fail"}>
                {status}
              </b>,
              [
                "จำนวนแถว",
                "นับเวลาจริง ≤ เป้า",
                "ทั้งหมด − ตรงเวลา",
                "ตรงเวลา ÷ ทั้งหมด × 100",
                "รวมชั่วโมง ÷ ทั้งหมด",
                "รวมสตางค์ ÷ 100",
              ][i],
            ])}
          />
        </section>
      ))}
    </>
  );
}
