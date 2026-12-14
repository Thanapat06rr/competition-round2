"use client";
import Link from "next/link";
import { useState, useMemo, useContext } from "react";
import {
  PackageOpen,
  LayoutDashboard,
  ChartNoAxesCombined,
  Lightbulb,
  Table2,
  Database,
  ShieldCheck,
  RotateCcw,
  Search,
  MapPin,
  Truck,
  ChevronDown,
  Menu,
  ChevronRight,
  Box,
} from "lucide-react";
import { Context } from "./state";
import { filter, rows } from "./data";
import { Charts, fmt } from "./charts";
import { Explorer, Reports } from "./reports";
import { Button } from "./ui/button";
const pages = [
  ["", "ภาพรวม", LayoutDashboard],
  ["delivery", "วิเคราะห์การจัดส่ง", ChartNoAxesCombined],
  ["insights", "ข้อค้นพบ", Lightbulb],
  ["explorer", "สำรวจข้อมูล", Table2],
  ["quality", "คุณภาพข้อมูล", Database],
  ["verification", "ตรวจสอบข้อมูล", ShieldCheck],
] as const;
export default function Dashboard({
  version: data_version,
  path,
  dictionary,
}: {
  version: string;
  path: string;
  dictionary: string[][];
}) {
  const [f, set] = useContext(Context),
    [open, toggle] = useState(false);
  const a = useMemo(() => filter(f), [f]);
  const title = pages.find((p) => p[0] === path)?.[1];
  const live = ["", "delivery", "explorer"].includes(path);
  return (
    <>
      {open && (
        <button
          className="fixed inset-0 bg-black/25 z-20"
          aria-label="ปิด"
          onClick={() => toggle(false)}
        />
      )}
      <aside className={open ? "show" : ""}>
        <div className="brand">
          <span>
            <PackageOpen size={24} />
          </span>
          ParcelScope
        </div>
        <nav>
          {pages.map(([href, name, Icon], i) => (
            <div key={href}>
              {(i === 0 || i === 3) && (
                <small>{i ? "จัดการข้อมูล" : "การวิเคราะห์"}</small>
              )}
              <Link
                onClick={() => toggle(false)}
                className={path === href ? "active" : ""}
                href={"/" + href}
              >
                <Icon size={20} />
                {name}
              </Link>
            </div>
          ))}
        </nav>
        <footer>
          <Database size={18} />
          ชุดข้อมูลภาคอีสาน
          <br />
          {data_version}
        </footer>
      </aside>
      <main
        onPointerDown={(e) => {
          for (const d of document.querySelectorAll("details[open]"))
            if (!d.contains(e.target as Node)) d.removeAttribute("open");
        }}
      >
        <header>
          <button
            className="lg:hidden"
            aria-label="เมนู"
            onClick={() => toggle(true)}
          >
            <Menu />
          </button>
          <span className="hidden sm:flex items-center gap-3">
            แดชบอร์ด <ChevronRight size={15} />
          </span>
          <b>{title}</b>
          <span className="ml-auto rounded-full text-blue-700 bg-blue-50 px-3 py-1 text-xs flex items-center gap-2">
            <Box size={15} />
            ข้อมูลจำลอง
          </span>
          <span className="text-xs">{data_version}</span>
        </header>
        <article>
          <div>
            <h1>{path ? title : "ภาพรวมการจัดส่ง"}</h1>
            <p>
              การขนส่งพัสดุในภาคอีสาน • มกราคม – พฤศจิกายน 2026{" "}
              {live && " · " + fmt(a.length) + " รายการ"}
            </p>
          </div>
          {live && (
            <section className="filters">
              <div className="dates">
                {(["date_from", "date_to"] as const).map((key, i) => (
                  <label key={key}>
                    {i ? "ถึง" : "จาก"}
                    <input
                      aria-label={i ? "ถึง" : "จาก"}
                      type="date"
                      value={f[key] || ""}
                      onChange={(e) => set({ ...f, [key]: e.target.value })}
                    />
                  </label>
                ))}
              </div>
              {(["province", "service_type"] as const).map((key, i) => {
                const selected = f[key] || [];
                return (
                  <details
                    key={key}
                    onBlur={(e) => {
                      if (
                        e.relatedTarget &&
                        !e.currentTarget.contains(e.relatedTarget)
                      )
                        e.currentTarget.open = false;
                    }}
                  >
                    <summary>
                      {i ? <Truck /> : <MapPin />}
                      {selected.length
                        ? selected.length === 1
                          ? selected[0]
                          : (i ? "บริการ" : "จังหวัด") +
                            " (" +
                            selected.length +
                            ")"
                        : i
                          ? "ทุกบริการ"
                          : "ทุกจังหวัด"}
                      <ChevronDown />
                    </summary>
                    <div>
                      {[...new Set(rows.map((r) => r[key]))].sort().map((v) => (
                        <label key={v}>
                          <input
                            type="checkbox"
                            checked={selected.includes(v)}
                            onChange={(e) =>
                              set({
                                ...f,
                                [key]: e.target.checked
                                  ? [...selected, v]
                                  : selected.filter((x) => x !== v),
                              })
                            }
                          />
                          {v}
                        </label>
                      ))}
                    </div>
                  </details>
                );
              })}
              <label className="search">
                <Search />
                <input
                  type="search"
                  placeholder="รหัส จังหวัด บริการ"
                  value={f.q || ""}
                  onChange={(e) => set({ ...f, q: e.target.value })}
                />
              </label>
              <Button variant="ghost" onClick={() => set({})}>
                <RotateCcw />
                ล้างตัวกรอง
              </Button>
            </section>
          )}
          {live ? (
            path === "explorer" ? (
              <Explorer key={JSON.stringify(f)} a={a} />
            ) : (
              <Charts a={a} analysis={!!path} />
            )
          ) : (
            <Reports path={path} dictionary={dictionary} />
          )}
        </article>
      </main>
    </>
  );
}
