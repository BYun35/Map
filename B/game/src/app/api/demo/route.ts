import { randomUUID, createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { DemoCase, initialCases } from "@/lib/demo-data";
import { taipeiArea } from "@/lib/taipei-location";

type SavedReply = { status: number; body: Record<string, unknown>; fingerprint: string; expiresAt: number };
const IDEMPOTENCY_TTL = 24 * 60 * 60 * 1000;
let cases: DemoCase[] = initialCases.map((item) => ({ ...item }));
let checkedInDay = "";
let checkedInCaseId = "";
let checkedInAtUtc = "";
const checkinRecords = new Map<string, Record<string, unknown>>();
const idempotentReplies = new Map<string, SavedReply>();
const neighborSubmissions = new Map<string, number[]>();

function newCaseId() {
  return `MAP-${randomUUID().slice(0, 8).toUpperCase()}`;
}

function taipeiDay() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Taipei", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
}

function taipeiMinutesAfterMidnight() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Taipei", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date());
  const hour = Number(parts.find((part) => part.type === "hour")?.value || 0);
  const minute = Number(parts.find((part) => part.type === "minute")?.value || 0);
  return hour * 60 + minute;
}

function reply(body: Record<string, unknown>, status = 200, key?: string, fingerprint = "") {
  if (key) idempotentReplies.set(key, { status, body, fingerprint, expiresAt: Date.now() + IDEMPOTENCY_TTL });
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function GET(request: Request) {
  const caseId = new URL(request.url).searchParams.get("caseId");
  if (caseId) {
    const checkin = checkinRecords.get(caseId);
    if (checkin) return NextResponse.json({ ok: true, record: checkin, demo: true }, { headers: { "Cache-Control": "no-store" } });
    const found = cases.find((item) => item.id === caseId);
    if (found?.origin === "neighbor") return NextResponse.json({ error: "一般通報不能使用案件編號查詢個案或案件內容。" }, { status: 404, headers: { "Cache-Control": "no-store" } });
    return found
      ? NextResponse.json({ ok: true, case: found, demo: true }, { headers: { "Cache-Control": "no-store" } })
      : NextResponse.json({ error: "找不到這筆示範案件。" }, { status: 404, headers: { "Cache-Control": "no-store" } });
  }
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

  const key = request.headers.get("Idempotency-Key") || "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(key)) {
    return NextResponse.json({ error: "缺少有效的操作識別碼，請重新操作。" }, { status: 400 });
  }
  const fingerprint = createHash("sha256").update(JSON.stringify(body)).digest("hex");
  for (const [savedKey, saved] of idempotentReplies) {
    if (saved.expiresAt <= Date.now()) idempotentReplies.delete(savedKey);
  }
  const previous = idempotentReplies.get(key);
  if (previous) {
    if (previous.fingerprint !== fingerprint) {
      return NextResponse.json({ error: "同一操作識別碼不能用於不同內容。" }, { status: 409 });
    }
    return NextResponse.json(previous.body, { status: previous.status, headers: { "Cache-Control": "no-store" } });
  }

  if (body.action === "checkin") {
    const day = taipeiDay();
    if (taipeiMinutesAfterMidnight() < 5 * 60) {
      return NextResponse.json({ error: "每日 05:00 後才能報平安；目前尚未開放。", status: "not_started", day, displayTimezone: "Asia/Taipei", demo: true }, { status: 422 });
    }
    if (checkedInDay === day) {
      return reply({ ok: false, error: "今日已完成報平安。", duplicate: true, caseId: checkedInCaseId, subjectId: "demo-subject-03", createdAtUtc: checkedInAtUtc, displayTimezone: "Asia/Taipei", source: "elder_web", status: "green", isSubmittedByDelegate: false, day, demo: true }, 409, key, fingerprint);
    }
    checkedInDay = day;
    checkedInCaseId = newCaseId();
    checkedInAtUtc = new Date().toISOString();
    const record = { caseId: checkedInCaseId, subjectId: "demo-subject-03", createdAtUtc: checkedInAtUtc, displayTimezone: "Asia/Taipei", source: "elder_web", status: "green", isSubmittedByDelegate: false, day };
    checkinRecords.set(checkedInCaseId, record);
    cases = cases.map((item) => item.id === "MAP-2403"
      ? { ...item, status: "green", updatedAt: new Date().toLocaleTimeString("zh-TW", { timeZone: "Asia/Taipei", hour: "2-digit", minute: "2-digit" }), detail: "今天已完成報平安。" }
      : item);
    return reply({ ok: true, ...record, demo: true }, 201, key, fingerprint);
  }

  if (body.action === "report") {
    const category = typeof body.category === "string" ? body.category : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const photoCount = Number(body.photoCount || 0);
    if (!category) return NextResponse.json({ error: "請選擇需要協助的狀況。" }, { status: 400 });
    if (description.length < 1 || description.length > 500) return NextResponse.json({ error: "補充說明請填寫 1 到 500 個字。" }, { status: 400 });
    if (!Number.isInteger(photoCount) || photoCount < 0 || photoCount > 3) return NextResponse.json({ error: "照片數量需介於 0 到 3 張。" }, { status: 400 });
    let reportArea = "示範區";
    if (body.origin === "neighbor") {
      const district = typeof body.district === "string" ? body.district : "";
      const village = typeof body.village === "string" ? body.village : "";
      const location = body.county === "臺北市" ? taipeiArea(district, village) : null;
      if (!location) return NextResponse.json({ error: "請選擇臺北市的行政區與對應里別。" }, { status: 400 });
      reportArea = location;
      const source = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "demo-local-device";
      const sourceHash = createHash("sha256").update(source).digest("hex");
      const cutoff = Date.now() - 60 * 60 * 1000;
      const recent = (neighborSubmissions.get(sourceHash) || []).filter((time) => time > cutoff);
      if (recent.length >= 5) return NextResponse.json({ error: "此裝置本小時的示範通報次數已達上限，請稍後再試。" }, { status: 429 });
      recent.push(Date.now());
      neighborSubmissions.set(sourceHash, recent);
    }
    const caseId = newCaseId();
    const origin = body.origin === "neighbor" ? "neighbor" : "elder";
    const createdAtUtc = new Date().toISOString();
    cases = [{ id: caseId, label: body.origin === "neighbor" ? "新建立的示範異常通報" : "新建立的示範協助案件", area: reportArea, status: "yellow", updatedAt: "剛剛", detail: `${category}｜示範通報，未保存道路門牌、描述或照片。`, origin }, ...cases];
    return reply({ ok: true, caseId, subjectId: null, createdAtUtc, displayTimezone: "Asia/Taipei", source: origin === "neighbor" ? "neighbor_web" : "elder_web", status: "accepted", isSubmittedByDelegate: false, notificationStatus: "not_applicable", demo: true }, 201, key, fingerprint);
  }

  if (body.action === "emergency") {
    const caseId = newCaseId();
    const createdAtUtc = new Date().toISOString();
    cases = [{ id: caseId, label: "模擬緊急案件", area: "虛構示範區", status: "red", updatedAt: "剛剛", detail: "模擬 GPS、電話與通知流程；未讀取真實位置、未撥號、未發送訊息。", origin: "emergency" }, ...cases];
    return reply({ ok: true, caseId, subjectId: null, createdAtUtc, displayTimezone: "Asia/Taipei", source: "elder_emergency", status: "red", isSubmittedByDelegate: false, phoneStatus: "simulated", notificationStatus: "simulated", locationStatus: "simulated", simulatedLocation: { latitude: 25, longitude: 121 }, channels: { line: "simulated", sms: "simulated", voice: "simulated" }, demo: true }, 201, key, fingerprint);
  }

  if (body.action === "claim") {
    const caseId = typeof body.caseId === "string" ? body.caseId : "";
    const actorRole = typeof body.actorRole === "string" ? body.actorRole : "";
    if (!["指定家屬", "大樓管理員／保全", "里長／里幹事", "社工／個管師"].includes(actorRole)) {
      return NextResponse.json({ error: "你沒有權限執行此操作。" }, { status: 403 });
    }
    const found = cases.find((item) => item.id === caseId);
    if (!found) return NextResponse.json({ error: "找不到這筆示範案件。" }, { status: 404 });
    if (found.claimedBy && found.claimedBy !== actorRole) return NextResponse.json({ error: "這筆示範案件已由其他角色接手。" }, { status: 409 });
    found.claimedBy = actorRole;
    found.updatedAt = "剛剛";
    return reply({ ok: true, case: found, demo: true }, 200, key, fingerprint);
  }

  return NextResponse.json({ error: "不支援的示範操作。" }, { status: 400 });
}

