import Dashboard from "../dashboard";
import { data_version } from "../../practice-data/competition_round2_logistics/manifest.json";
import { readFileSync } from "node:fs";
export const dynamicParams = false;
export function generateStaticParams() {
  return [
    "",
    "delivery",
    "insights",
    "explorer",
    "quality",
    "verification",
  ].map((p) => ({ path: p ? [p] : [] }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const path = (await params).path?.[0] || "";
  const dictionary =
    path === "quality"
      ? readFileSync(
          "practice-data/competition_round2_logistics/data_dictionary.csv",
          "utf8",
        )
          .trim()
          .split(/\r?\n/)
          .slice(1)
          .map((s) => s.split(","))
      : [];
  return <Dashboard path={path} dictionary={dictionary} version={data_version} />;
}
