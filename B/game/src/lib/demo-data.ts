export type CareStatus = "green" | "yellow" | "red" | "gray";
export type DemoCase = { id: string; label: string; area: string; status: CareStatus; updatedAt: string; detail: string; claimedBy?: string; origin?: "sample" | "elder" | "neighbor" | "emergency" };
export const initialCases: DemoCase[] = [
  { id: "MAP-2401", label: "長者示範個案 01", area: "松林里", status: "yellow", updatedAt: "今天 08:42", detail: "尚未收到今天的報平安回覆。", origin: "sample" },
  { id: "MAP-2402", label: "長者示範個案 02", area: "新和里", status: "red", updatedAt: "今天 09:18", detail: "示範緊急案件，等待關懷者認領。", origin: "sample" },
  { id: "MAP-2403", label: "長者示範個案 03", area: "松林里", status: "green", updatedAt: "今天 08:03", detail: "今天已完成報平安。", origin: "sample" },
  { id: "MAP-2404", label: "長者示範個案 04", area: "文德里", status: "gray", updatedAt: "昨天 17:22", detail: "目前為暫停關懷狀態。", origin: "sample" },
];
export const statusLabels: Record<CareStatus, string> = { green: "平安", yellow: "待關懷", red: "緊急", gray: "暫停" };
