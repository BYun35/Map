import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { DemoCase, initialCases } from "@/lib/demo-data";

let cases: DemoCase[] = initialCases.map((item) => ({ ...item }));
let didCheckIn = false;
const idempotentReplies = new Map<string, { status: number; body: Record<string, unknown> }>();

function newCaseId() {
  return `MAP-${randomUUID().slice(0, 8).toUpperCase()}`;
}

function reply(body: Record<string, unknown>, status = 200, key?: string) {
  if (key) idempotentReplies.set(key, { status, body });
  return NextResponse.json(body, { status });
}

export async function GET() {
  return NextResponse.json(
    { demo: true, updatedAt: new Date().toISOString(), cases },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "請求內容格式錯誤。" }, { status: 400 });
  }

  const key = request.headers.get("Idempotency-Key") || undefined;
  if (key && idempotentReplies.has(key)) {
    const previous = idempotentReplies.get(key)!;
    return NextResponse.json(previous.body, { status: previous.status });
  }

  if (body.action === "checkin") {
    if (didCheckIn) return reply({ error: "今日已完成報平安。", duplicate: true }, 409, key);
    didCheckIn = true;
    cases = cases.map((item) => item.id === "MAP-2403"
      ? { ...item, status: "green", updatedAt: "剛剛", detail: "今天已完成報平安。" }
      : item);
    return reply({ ok: true, status: "green", demo: true }, 201, key);
  }

  if (body.action === "report") {
    const category = typeof body.category === "string" ? body.category : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const photoCount = Number(body.photoCount || 0);
    if (!category) return NextResponse.json({ error: "請選擇需要協助的狀況。" }, { status: 400 });
    if (description.length < 1 || description.length > 500) return NextResponse.json({ error: "補充說明請填寫 1 到 500 個字。" }, { status: 400 });
    if (!Number.isInteger(photoCount) || photoCount < 0 || photoCount > 3) return NextResponse.json({ error: "照片數量需介於 0 到 3 張。" }, { status: 400 });
    const caseId = newCaseId();
    cases = [{ id: caseId, label: "新建立的示範通報", area: "示範區", status: "yellow", updatedAt: "剛剛", detail: `${category}｜示範通報，未保存描述。` }, ...cases];
    return reply({ ok: true, caseId, status: "accepted", notifications: "simulated", demo: true }, 201, key);
  }

  if (body.action === "emergency") {
    const caseId = newCaseId();
    cases = [{ id: caseId, label: "示範緊急案件", area: "位置未分享", status: "red", updatedAt: "剛剛", detail: "示範案件已建立；未發送任何真實通知。" }, ...cases];
    return reply({ ok: true, caseId, phoneStatus: "not_launched", notifyStatus: "simulated_not_sent", locationStatus: "not_shared", demo: true }, 201, key);
  }

  if (body.action === "claim") {
    const caseId = typeof body.caseId === "string" ? body.caseId : "";
    const actorRole = typeof body.actorRole === "string" ? body.actorRole : "";
    if (!["指定家屬", "大樓管理員／保全", "里長／里幹事", "社工／個管師"].includes(actorRole)) return NextResponse.json({ error: "這個展示身分不能認領案件。" }, { status: 403 });
    const found = cases.find((item) => item.id === caseId);
    if (!found) return NextResponse.json({ error: "找不到這筆示範案件。" }, { status: 404 });
    found.claimedBy = actorRole;
    found.updatedAt = "剛剛";
    return reply({ ok: true, case: found, demo: true }, 200, key);
  }

  return NextResponse.json({ error: "不支援的示範操作。" }, { status: 400 });
}
