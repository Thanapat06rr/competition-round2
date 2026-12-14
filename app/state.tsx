"use client";
import { createContext, useState } from "react";
import type { Filter } from "./data";
export const Context = createContext<[Filter, (f: Filter) => void]>([
  {},
  () => {},
]);
export default function State({ children }: { children: React.ReactNode }) {
  const value = useState<Filter>({});
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
