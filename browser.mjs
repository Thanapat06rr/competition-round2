import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
import { csv, filter } from "./app/data.ts";
const b = await chromium.launch({ channel: "msedge" });
try {
  const p = await b.newPage();
  p.setDefaultTimeout(4000);
  const errors = [];
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  p.on("pageerror", (e) => errors.push(e.message));
  const go = async (path) => {
    const response = await p.goto(
      "http://127.0.0.1:" + (process.env.TEST_PORT || "3100") + "/" + path,
    );
    assert.equal(response.status(), 200);
    await p.waitForSelector("h1");
    await p.waitForTimeout(200);
  };
  const body = () => p.locator("body").innerText();
  for (const width of [1366, 768, 375]) {
    await p.setViewportSize({ width, height: 900 });
    for (const path of [
      "",
      "delivery",
      "insights",
      "quality",
      "verification",
      "explorer",
    ]) {
      await go(path);
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path + width,
      );
      if (path === "verification")
        assert.equal(await p.locator(".pass").count(), 30);
      if (width === 1366 || !path) {
        console.log(
          path || "home",
          width,
          await p.evaluate(
            () => performance.getEntriesByType("navigation")[0].loadEventEnd,
          ),
        );
      }
      if (!path || path === "delivery")
        assert.equal(await p.locator(".recharts-area-dot").count(), 11);
      console.log(path || "home", width, "PASS");
    }
  }
  await p.setViewportSize({ width: 1366, height: 900 });
  await go("");
  const click = (s) => p.getByText(s, { exact: true }).first().click();
  await click("ทุกจังหวัด");
  await click("มุกดาหาร");
  await p.locator("h1").click();
  assert.match(await body(), /86.18/);
  const selected = filter({ province: ["มุกดาหาร"] });
  assert.deepEqual(await p.locator(".cards strong").allTextContents(), [
    "304",
    "86.18",
    "32.31",
    "27,036.50",
  ]);
  assert.equal(
    await p.locator(".recharts-area-dot").count(),
    new Set(selected.map((r) => r.ship_date.slice(0, 7))).size,
  );
  await click("สำรวจข้อมูล");
  await p.waitForSelector("tbody");
  assert.match(await body(), /304/);
  assert.deepEqual(
    await p.locator("tbody tr td:first-child").allTextContents(),
    selected.slice(0, 10).map((r) => r.shipment_id),
  );
  await click("ถัดไป");
  const dl = p.waitForEvent("download");
  await click("ดาวน์โหลด CSV");
  const data = fs.readFileSync(await (await dl).path());
  assert.deepEqual(data, Buffer.from(csv(filter({ province: ["มุกดาหาร"] }))));
  assert.equal(data.subarray(0, 3).toString("hex"), "efbbbf");
  const lines = data.toString("utf8").split("\r\n").slice(1);
  assert.deepEqual(
    lines.map((line) => line.slice(1, -1).split('","')),
    selected.map((r) => Object.values(r).map(String)),
  );
  console.log("CSV PASS", data.length);
  await p.locator("th button").first().click();
  await p.locator("th button").first().click();
  assert.match(await p.locator("th").first().innerText(), /↓/);
  await click("ล้างตัวกรอง");
  await p.locator("[type=search]").fill("shp-00001");
  assert.equal(await p.locator("tbody tr").count(), 1);
  await click("ภาพรวม");
  await p.waitForSelector(".cards");
  await p.locator("[type=search]").fill("ZZZ");
  assert.match(await body(), /ไม่พบข้อมูล/);
  assert.equal(
    await p
      .locator(".cards strong")
      .allTextContents()
      .then((v) => v.join("|")),
    "0|—|—|0.00",
  );
  await click("ล้างตัวกรอง");
  await click("ทุกบริการ");
  await click("ด่วน");
  await p.locator("input[type=date]").first().fill("2026-08-01");
  await p.locator("input[type=date]").last().fill("2026-09-30");
  assert.match(await body(), /55.86/);
  await click("ล้างตัวกรอง");
  await click("ทุกจังหวัด");
  await click("มุกดาหาร");
  await click("นครพนม");
  assert.match(await body(), /606 รายการ/);
  console.log("interactions PASS");
  assert.deepEqual(errors, []);
  console.log("console PASS");
} finally {
  await b.close();
}
