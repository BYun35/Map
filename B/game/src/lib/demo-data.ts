import { demoAreas } from "@/lib/taipei-location";

export type CareStatus = "green" | "yellow" | "red" | "gray";
export type DemoCase = { id: string; label: string; area: string; status: CareStatus; updatedAt: string; detail: string; seniorId?: string; claimedBy?: string; origin?: "sample" | "elder" | "neighbor" | "emergency" };
export const initialCases: DemoCase[] = [
  { id: "MAP-2401", label: "陳阿月", area: demoAreas.songshan, seniorId: "senior-01", status: "yellow", updatedAt: "今天 08:42", detail: "尚未收到今天的報平安回覆。", origin: "sample" },
  { id: "MAP-2402", label: "林添福", area: demoAreas.daan, seniorId: "senior-02", status: "red", updatedAt: "今天 09:18", detail: "示範緊急案件，等待關懷者認領。", origin: "sample" },
  { id: "MAP-2403", label: "黃秀英", area: demoAreas.wenshan, seniorId: "senior-03", status: "green", updatedAt: "今天 08:03", detail: "今天已完成報平安。", origin: "sample" },
  { id: "MAP-2404", label: "張明德", area: demoAreas.songshan, seniorId: "senior-04", status: "gray", updatedAt: "昨天 17:22", detail: "目前為暫停關懷狀態。", origin: "sample" },
  { id: "MAP-2405", label: "王美珠", area: demoAreas.daan, seniorId: "senior-05", status: "yellow", updatedAt: "今天 08:55", detail: "尚未收到今天的報平安回覆。", origin: "sample" },
];
export const statusLabels: Record<CareStatus, string> = { green: "平安", yellow: "待關懷", red: "緊急", gray: "暫停" };
