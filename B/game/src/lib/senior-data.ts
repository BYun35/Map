import { getSupabase } from "@/lib/supabase";
import { demoAreas } from "@/lib/taipei-location";

export type Senior = {
  id: string;
  name: string;
  phone: string;
  token: string;
  avatar_color: string;
  created_at: string;
  area: string;
};
export type CheckIn = {
  id: string;
  senior_id: string;
  status: "safe" | "need_help";
  created_at: string;
};
export type SeniorView = Senior & { status: "safe" | "need_help" | "pending"; last_check_in: string | null };

const STORE_KEY = "map-senior-checkins-v1";
const CHANNEL_NAME = "map-senior-checkins";
function todayInTaipei() {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Taipei" });
}
export const demoSeniors: Senior[] = [
  { id: "senior-01", name: "陳阿月", phone: "09xx-xxx-101", token: "demo", avatar_color: "#91a987", created_at: "2026-01-04T00:00:00.000Z", area: demoAreas.songshan },
  { id: "senior-02", name: "林添福", phone: "09xx-xxx-202", token: "lin", avatar_color: "#c49a72", created_at: "2026-01-08T00:00:00.000Z", area: demoAreas.daan },
  { id: "senior-03", name: "黃秀英", phone: "09xx-xxx-303", token: "huang", avatar_color: "#ad8f9f", created_at: "2026-01-12T00:00:00.000Z", area: demoAreas.wenshan },
  { id: "senior-04", name: "張明德", phone: "09xx-xxx-404", token: "chang", avatar_color: "#839bad", created_at: "2026-01-17T00:00:00.000Z", area: demoAreas.songshan },
  { id: "senior-05", name: "王美珠", phone: "09xx-xxx-505", token: "wang", avatar_color: "#b99a61", created_at: "2026-01-22T00:00:00.000Z", area: demoAreas.daan },
];

function seed(): CheckIn[] {
  const now = new Date();
  return [0, 2].map((index) => ({ id: `seed-${todayInTaipei()}-${index}`, senior_id: demoSeniors[index].id, status: "safe", created_at: now.toISOString() }));
}
function readLocal(): CheckIn[] {
  try {
    const day = todayInTaipei();
    const value = localStorage.getItem(STORE_KEY);
    if (!value) { const initial = seed(); localStorage.setItem(STORE_KEY, JSON.stringify({ day, checkIns: initial })); return initial; }
    const parsed = JSON.parse(value) as { day: string; checkIns: CheckIn[] };
    if (parsed.day !== day || !Array.isArray(parsed.checkIns)) { const initial = seed(); localStorage.setItem(STORE_KEY, JSON.stringify({ day, checkIns: initial })); return initial; }
    return parsed.checkIns;
  } catch { return seed(); }
}
export function getDemoSnapshot(): SeniorView[] {
  const checkIns = readLocal();
  return demoSeniors.map((senior) => {
    const latest = checkIns.filter((item) => item.senior_id === senior.id).sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
    return { ...senior, status: latest?.status ?? "pending", last_check_in: latest?.created_at ?? null };
  });
}
const listeners = new Set<() => void>();
let channel: BroadcastChannel | null = null;
function notify() { listeners.forEach((listener) => listener()); }
export function subscribeDemo(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => { if (event.key === STORE_KEY) notify(); };
  window.addEventListener("storage", onStorage);
  if (typeof BroadcastChannel !== "undefined") {
    channel ??= new BroadcastChannel(CHANNEL_NAME);
    channel.addEventListener("message", notify);
  }
  return () => { listeners.delete(listener); window.removeEventListener("storage", onStorage); };
}
export async function getSeniorFeed(): Promise<SeniorView[]> {
  const supabase = getSupabase();
  if (!supabase) return getDemoSnapshot();
  const { data: seniors, error: seniorError } = await supabase.from("seniors").select("id,name,phone,token,avatar_color,created_at,area");
  if (seniorError) throw seniorError;
  const { data: checkIns, error } = await supabase.from("check_ins").select("id,senior_id,status,created_at").order("created_at", { ascending: false });
  if (error) throw error;
  const latest = new Map<string, CheckIn>();
  for (const item of (checkIns ?? []) as CheckIn[]) if (!latest.has(item.senior_id)) latest.set(item.senior_id, item);
  return ((seniors ?? []) as Senior[]).map((senior) => ({ ...senior, status: latest.get(senior.id)?.status ?? "pending", last_check_in: latest.get(senior.id)?.created_at ?? null }));
}
export async function submitCheckIn(token: string, status: "safe" | "need_help"): Promise<CheckIn> {
  const supabase = getSupabase();
  if (supabase) {
    const { data: senior, error: lookupError } = await supabase.from("seniors").select("id").eq("token", token).maybeSingle();
    if (lookupError) throw lookupError;
    if (!senior) throw new Error("找不到這個示範回報連結。");
    const { data: existing, error: existingError } = await supabase.from("check_ins").select("id,senior_id,status,created_at").eq("senior_id", senior.id).gte("created_at", new Date(`${todayInTaipei()}T00:00:00+08:00`).toISOString()).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (existingError) throw existingError;
    if (existing?.status === status) return existing as CheckIn;
    const { data, error } = await supabase.from("check_ins").insert({ senior_id: senior.id, status }).select("id,senior_id,status,created_at").single();
    if (error) throw error;
    return data as CheckIn;
  }
  const senior = demoSeniors.find((item) => item.token === token);
  if (!senior) throw new Error("找不到這個示範回報連結。");
  const existing = readLocal();
  const previous = existing.find((item) => item.senior_id === senior.id);
  if (previous?.status === status) return previous;
  const record: CheckIn = { id: crypto.randomUUID(), senior_id: senior.id, status, created_at: new Date().toISOString() };
  const updated = [record, ...existing.filter((item) => item.senior_id !== senior.id)];
  localStorage.setItem(STORE_KEY, JSON.stringify({ day: todayInTaipei(), checkIns: updated }));
  notify();
  channel?.postMessage({ type: "check-in", record });
  return record;
}
