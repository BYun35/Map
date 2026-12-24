"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DemoCase, CareStatus } from "@/lib/demo-data";
import { DemoNotice, PageFrame, StatusMark } from "@/components/ui";
import { motion } from "framer-motion";
import { Activity, Copy, Radio, ShieldCheck, UsersRound } from "lucide-react";
import { demoSeniors, getSeniorFeed, subscribeDemo, type SeniorView } from "@/lib/senior-data";
import { getSupabase } from "@/lib/supabase";
import { demoAreas, taipeiArea } from "@/lib/taipei-location";
import { taipeiVillages } from "@/lib/taipei-villages";
import TaipeiAreaMap from "@/components/taipei-area-map";

const roles = ["指定家屬", "大樓管理員／保全", "里長／里幹事", "社工／個管師"];
const demoAccounts = [
  { role: "指定家屬", email: "family@map.test", password: "family-demo-123", name: "王小明（陳阿月家屬）", scope: "只查看陳阿月", location: demoAreas.songshan, seniorIds: ["senior-01"], area: "" },
  { role: "大樓管理員／保全", email: "building@map.test", password: "building-demo-123", name: "陳先生（松山區莊敬里示範社區）", scope: "查看示範社區的陳阿月、張明德", location: demoAreas.songshan, seniorIds: ["senior-01", "senior-04"], area: "" },
  { role: "里長／里幹事", email: "village@map.test", password: "village-demo-123", name: "林里長（示範帳號）", scope: "選擇區里後查看該里長者與通報", location: demoAreas.daan, seniorIds: [], area: demoAreas.daan },
  { role: "社工／個管師", email: "socialworker@map.test", password: "social-demo-123", name: "李社工（社區關懷站）", scope: "查看負責個案：林添福、黃秀英", location: `${demoAreas.daan}、${demoAreas.wenshan}`, seniorIds: ["senior-02", "senior-03"], area: "" },
];
const filters: { key: "all" | CareStatus; label: string }[] = [{ key: "all", label: "全部個案" }, { key: "red", label: "緊急" }, { key: "yellow", label: "待關懷" }, { key: "green", label: "平安" }, { key: "gray", label: "暫停" }];

export default function CareDashboardView() {
  const [cases, setCases] = useState<DemoCase[]>([]);
  const [filter, setFilter] = useState<"all" | CareStatus>("all");
  const [role, setRole] = useState("");
  const [demoAccess, setDemoAccess] = useState(false);
  const [demoEmail, setDemoEmail] = useState("");
  const [demoPassword, setDemoPassword] = useState("");
  const [selectedDemoAccount, setSelectedDemoAccount] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("大安區");
  const [selectedVillage, setSelectedVillage] = useState("古莊里");
  const [loginError, setLoginError] = useState("");
  const [updated, setUpdated] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<DemoCase | null>(null);
  const [claiming, setClaiming] = useState(false);
  const [quickAction, setQuickAction] = useState("");
  const [seniorFeed, setSeniorFeed] = useState<SeniorView[]>([]);
  const [mapZoom, setMapZoom] = useState(1);
  const [mapOffset, setMapOffset] = useState({ x: 0, y: 0 });
  const mapDrag = useRef<{ pointerX: number; pointerY: number; offsetX: number; offsetY: number } | null>(null);
  const roleAccount = demoAccounts.find((account) => account.role === role);
  const selectedArea = taipeiArea(selectedDistrict, selectedVillage);
  const roleLocation = role === "里長／里幹事" ? selectedArea : roleAccount?.location;
  const areaScope = role === "里長／里幹事" ? selectedArea : roleAccount?.area;
  const canViewSenior = (seniorId: string, area: string) => Boolean(roleAccount && (roleAccount.seniorIds.includes(seniorId) || (areaScope && areaScope === area)));
  const scopedSeniorFeed = seniorFeed.filter((senior) => canViewSenior(senior.id, senior.area));
  const refresh = useCallback(async () => {
    setError("");
    try {
      const response = await fetch("/api/demo", { cache: "no-store" });
      if (!response.ok) throw new Error();
      const data = await response.json();
      setCases(data.cases);
      setUpdated(new Date(data.updatedAt).toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Taipei" }));
    } catch { setError("連線失敗，保留最後一次載入的資料。"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => {
    if (!demoAccess) return;
    const initialRefresh = window.setTimeout(() => void refresh(), 0);
    const interval = window.setInterval(() => void refresh(), 60000);
    const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("map-demo-reports") : null;
    if (channel) channel.onmessage = () => void refresh();
    return () => { window.clearTimeout(initialRefresh); window.clearInterval(interval); channel?.close(); };
  }, [refresh, demoAccess]);
  useEffect(() => {
    if (!demoAccess) return;
    let active = true;
    const supabase = getSupabase();
    const load = () => { void getSeniorFeed().then((rows) => { if (active) setSeniorFeed(rows); }).catch(() => { if (active) setError("長者資料讀取失敗，請確認 Supabase 表格、RLS 與網路設定。"); }); };
    load();
    if (!supabase) {
      const unsubscribe = subscribeDemo(load);
      return () => { active = false; unsubscribe(); };
    }
    const subscription = supabase.channel("dashboard-check-ins").on("postgres_changes", { event: "*", schema: "public", table: "check_ins" }, load).subscribe();
    return () => { active = false; void supabase.removeChannel(subscription); };
  }, [demoAccess]);
  useEffect(() => {
    if (!selected) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setSelected(null); return; }
      if (event.key !== "Tab") return;
      const dialog = document.querySelector<HTMLElement>("[role='dialog']");
      const focusable = dialog ? Array.from(dialog.querySelectorAll<HTMLElement>("button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex='-1'])")) : [];
      if (!focusable.length) return;
      if (event.shiftKey && document.activeElement === focusable[0]) { event.preventDefault(); focusable[focusable.length - 1].focus(); }
      else if (!event.shiftKey && document.activeElement === focusable[focusable.length - 1]) { event.preventDefault(); focusable[0].focus(); }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [selected]);
  const checkInBySenior = new Map(seniorFeed.map((senior) => [senior.id, senior]));
  const syncedCases = cases.map((item) => {
    if (!item.seniorId) return item;
    const checkIn = checkInBySenior.get(item.seniorId);
    if (!checkIn || (checkIn.status !== "safe" && checkIn.status !== "need_help")) return item;
    const updatedAt = checkIn.last_check_in
      ? new Date(checkIn.last_check_in).toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Taipei" })
      : "剛剛";
    return checkIn.status === "safe"
      ? { ...item, status: "green" as const, updatedAt: `今天 ${updatedAt}`, detail: "長者已從專屬頁面完成今日平安回報。" }
      : { ...item, status: "yellow" as const, updatedAt: `今天 ${updatedAt}`, detail: "長者從專屬頁面提出需要協助。" };
  });
  const scopedCases = syncedCases.filter((item) => item.seniorId ? canViewSenior(item.seniorId, item.area) : item.origin === "neighbor" && Boolean(areaScope && areaScope === item.area));
  const visibleCases = scopedCases.filter((item) => filter === "all" || item.status === filter).sort((a, b) => ({ red: 0, yellow: 1, green: 2, gray: 3 }[a.status] - { red: 0, yellow: 1, green: 2, gray: 3 }[b.status]));
  const counts = { red: scopedCases.filter((item) => item.status === "red").length, yellow: scopedCases.filter((item) => item.status === "yellow").length, green: scopedCases.filter((item) => item.status === "green").length, gray: scopedCases.filter((item) => item.status === "gray").length };
  const activeCount = Math.max(scopedCases.length - counts.gray, 0);
  const safeRate = activeCount ? Math.round((counts.green / activeCount) * 100) : 0;
  async function copyCheckinLink() {
    try {
      const token = scopedSeniorFeed.find((item) => item.status === "pending")?.token ?? scopedSeniorFeed[0]?.token ?? demoSeniors[0].token;
      await navigator.clipboard.writeText(`${window.location.origin}/check-in/${token}`);
      setQuickAction("示範回報連結已複製，可以自行貼到 LINE；網站不會代為傳送。");
    } catch { setQuickAction("瀏覽器未開放剪貼簿，請複製網址列中的示範連結。"); }
  }
  function simulateCall(label: string) {
    setQuickAction(`已記錄「聯繫 ${label}」示範操作，沒有撥出電話。`);
  }
  async function claim(item: DemoCase) {
    setClaiming(true);
    try {
      const response = await fetch("/api/demo", { method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": crypto.randomUUID() }, body: JSON.stringify({ action: "claim", caseId: item.id, actorRole: role }) });
      const data = await response.json();
      if (!response.ok) { setError(data.error || "目前無法認領案件。"); return; }
      await refresh(); setSelected(data.case);
    } catch { setError("連線失敗，請稍後再試。"); }
    finally { setClaiming(false); }
  }
  function demoLogin() {
    const account = demoAccounts.find((item) => item.email === demoEmail.trim().toLowerCase() && item.password === demoPassword && item.role === role);
    if (!account) {
      setLoginError("帳號、密碼和示範身分需符合同一組假帳號資料。");
      return;
    }
    if (role === "里長／里幹事" && !selectedArea) { setLoginError("請先選擇行政區與對應的里。"); return; }
    setLoginError("");
    setDemoAccess(true);
  }
  if (!demoAccess) return <PageFrame active="care" mode="demo"><main className="dashboard-page access-gate">
    <span className="eyebrow"><span className="eyebrow-dot" />關懷者專區・模擬登入</span><h1>登入課堂示範帳號</h1><p>帳號、密碼和身分都只是前端假資料，不會建立帳戶、驗證真實身分或保存密碼。</p>
    <label className="role-select-label">模擬電子郵件<input type="email" autoComplete="off" value={demoEmail} onChange={(event) => { setDemoEmail(event.target.value); setSelectedDemoAccount(""); }} placeholder="demo@map.test" /></label>
    <label className="role-select-label">模擬密碼<input type="password" autoComplete="new-password" value={demoPassword} onChange={(event) => { setDemoPassword(event.target.value); setSelectedDemoAccount(""); }} placeholder="map-demo-123" /></label>
    <label className="role-select-label">模擬檢視身分<select value={role} onChange={(event) => { setRole(event.target.value); setSelectedDemoAccount(""); }}><option value="">請選擇</option>{roles.map((item) => <option key={item}>{item}</option>)}</select></label>
    {role === "里長／里幹事" && <div className="demo-region-fields"><label className="role-select-label">示範行政區<select value={selectedDistrict} onChange={(event) => { setSelectedDistrict(event.target.value); setSelectedVillage(""); }}><option value="">選擇行政區</option>{Object.keys(taipeiVillages).map((district) => <option key={district} value={district}>{district}</option>)}</select></label><label className="role-select-label">示範里別<select value={selectedVillage} disabled={!selectedDistrict} onChange={(event) => setSelectedVillage(event.target.value)}><option value="">選擇里別</option>{(taipeiVillages[selectedDistrict] ?? []).map((village) => <option key={village} value={village}>{village}</option>)}</select></label></div>}
    {roleAccount && <p className="demo-location-hint" role="status">示範區里　{roleLocation || "請先選擇里別"}</p>}
    <div className="demo-account-list" aria-label="可用的課堂示範帳號"><p>點選角色帶入假帳號；登入後只顯示該角色負責的虛構個案：</p>{demoAccounts.map((account) => { const selected = selectedDemoAccount === account.email; return <button className={`demo-account-choice${selected ? " selected" : ""}`} type="button" key={account.email} aria-pressed={selected} onClick={() => { setSelectedDemoAccount(account.email); setRole(account.role); setDemoEmail(account.email); setDemoPassword(account.password); setLoginError(""); }}><strong>{account.role}</strong><span>{account.name}・{account.scope}</span><small>{account.email}　｜　{account.password}</small></button>; })}</div>
    {loginError && <p className="form-error" role="alert">{loginError}</p>}
    <button className="button button-dark" disabled={!role || !demoEmail || !demoPassword || (role === "里長／里幹事" && !selectedArea)} onClick={demoLogin}>模擬登入並查看資料 <span aria-hidden="true">→</span></button>
    <DemoNotice>角色範圍只用於課堂假資料畫面，不是正式登入或安全權限控管。一般鄰居／路人請使用免登入異常通報入口。</DemoNotice>
  </main></PageFrame>;

  return <PageFrame active="care" mode="demo"><main className="dashboard-page midnight-dashboard">
    <div className="dashboard-heading"><div><span className="eyebrow"><span className="eyebrow-dot" />關懷者專區・{role}</span><h1>我的關懷名單</h1><p>{role === "里長／里幹事" ? `查看${selectedArea}的長者與通報` : roleAccount?.scope}。先看需要優先關心的狀況，再依照你的角色採取行動。</p></div><button className="role-switch-button" onClick={() => { setDemoAccess(false); setRole(""); setDemoEmail(""); setDemoPassword(""); setSelectedDemoAccount(""); }}>切換示範角色</button></div>
    <DemoNotice>示範帳號：{demoEmail}。區里：{roleLocation}。畫面只顯示此角色負責範圍內的虛構個案；此範圍限制僅供課堂展示，不是正式安全權限控管。</DemoNotice>
    <section className="bento-overview" aria-label="今日平安總覽">
      <motion.article className="bento-card rate-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .45 }}>
        <div><span className="bento-kicker"><ShieldCheck size={17} />今日平安率</span><strong className="rate-number">{safeRate}<small>%</small></strong><p>依目前示範個案計算</p></div>
        <div className="progress-ring" style={{ "--rate": `${safeRate}%` } as React.CSSProperties}><span><ShieldCheck size={30} /></span></div>
      </motion.article>
      <motion.article className="bento-card number-card number-green" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .08 }}><span className="bento-kicker"><UsersRound size={17} />已回報</span><strong>{counts.green.toString().padStart(2, "0")}</strong><small>位長者今天平安</small></motion.article>
      <motion.article className="bento-card number-card number-amber" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .16 }}><span className="bento-kicker"><Activity size={17} />待關懷</span><strong>{(counts.yellow + counts.red).toString().padStart(2, "0")}</strong><small>尚未回報或需優先留意</small></motion.article>
      <motion.article className="bento-card live-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .24 }}><span className="bento-kicker"><Radio size={17} />即時動態 <i className="live-indicator" /></span><strong>{scopedCases.find((item) => item.status === "green")?.label || "等待今日回報"}</strong><small>{scopedCases.find((item) => item.status === "green")?.updatedAt || "目前沒有新訊號"}・資料每分鐘更新</small></motion.article>
    </section>
    <section className="priority-bento"><div className="priority-heading"><span><i className="amber-pulse" />優先關懷</span><small>先關心你負責且還沒回報的長者</small></div>{(scopedSeniorFeed.length ? scopedSeniorFeed.filter((item) => item.status === "pending" || item.status === "need_help") : scopedCases.filter((item) => item.status === "yellow").map((item) => ({ id: item.id, name: item.label, area: item.area, token: "demo", status: "pending" as const, last_check_in: null, phone: "", avatar_color: "", created_at: "" }))).slice(0, 2).map((item) => <motion.article className="priority-person" key={item.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}><div className="priority-avatar">{item.name.slice(-2)}</div><div className="priority-copy"><strong>{item.name}</strong><small>{item.area}・{item.status === "need_help" ? "需要協助" : "尚未回報"}</small></div><button className="copy-link-button" onClick={() => void copyCheckinLink()}><Copy size={17} />複製回報連結</button><button className="sim-dial-button" onClick={() => simulateCall(item.name)}>模擬聯繫</button></motion.article>)}</section>
    {quickAction && <p className="quick-action-note" role="status">{quickAction}</p>}
    <section className="connection-demo" aria-label="服務連線模擬狀態"><div className="connection-demo-heading"><div><span className="eyebrow">SIMULATED CONNECTIONS</span><h2>課堂服務連線演示</h2></div><span className="map-tag">全部為假狀態</span></div><div className="connection-demo-grid">{["登入帳號", "資料庫", "GPS 定位", "LINE 通知", "簡訊", "語音電話"].map((service) => <div className="connection-demo-card" key={service}><span className="connection-demo-dot" aria-hidden="true">✓</span><strong>{service}</strong><small>模擬已連線・未連外</small></div>)}</div><p>這些卡片只展示介面，不會連到服務商、讀取真實定位、儲存資料或發送通知。</p></section>
    <section className="metric-grid" aria-label="示範個案摘要">
      <div className="metric-card metric-red"><span className="metric-label">需要即時留意</span><strong>{counts.red.toString().padStart(2, "0")}</strong><span>緊急案件</span></div><div className="metric-card metric-yellow"><span className="metric-label">今日需關懷</span><strong>{counts.yellow.toString().padStart(2, "0")}</strong><span>尚未回報或新通報</span></div><div className="metric-card metric-green"><span className="metric-label">今日已平安</span><strong>{counts.green.toString().padStart(2, "0")}</strong><span>已完成報平安</span></div><div className="metric-card metric-gray"><span className="metric-label">暫停關懷</span><strong>{counts.gray.toString().padStart(2, "0")}</strong><span>排程暫停中</span></div>
    </section>
    <section className="panel cases-panel" aria-label="目前角色負責長者的即時回報狀態"><div className="panel-heading"><div><span className="eyebrow">LIVE CHECK-INS</span><h2>我的長者今日回報</h2></div><span className="map-tag">{getSupabase() ? "Supabase Realtime" : "跨分頁即時同步"}</span></div><div className="case-list">{scopedSeniorFeed.map((senior) => <article className="case-row" key={senior.id}><span className="case-avatar" style={{ background: senior.avatar_color }}>{senior.status === "safe" ? "✓" : senior.status === "need_help" ? "!" : "…"}</span><span className="case-main"><strong>{senior.name}</strong><small>{senior.area}・{senior.status === "safe" ? `已回報 ${new Date(senior.last_check_in || "").toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" })}` : senior.status === "need_help" ? "需要關懷" : "尚未回報"}</small></span><StatusMark status={senior.status === "safe" ? "green" : senior.status === "need_help" ? "yellow" : "gray"} /></article>)}</div></section>
    <div className="dashboard-columns">
      <section className="panel cases-panel"><div className="panel-heading"><div><span className="eyebrow">CASE OVERVIEW</span><h2>關懷名單</h2></div><button className="refresh-button" onClick={() => void refresh()} disabled={loading}>↻ <span>立即更新</span></button></div>
        <div className="filter-row" aria-label="案件狀態篩選">{filters.map((item) => <button key={item.key} className={filter === item.key ? "filter-chip active" : "filter-chip"} onClick={() => setFilter(item.key)} aria-pressed={filter === item.key}>{item.label}</button>)}</div>
        {error && <p className="inline-error" role="alert">{error}</p>}
        {loading ? <div className="empty-state"><span className="loading-ring" />正在載入資料…</div> : visibleCases.length === 0 ? <div className="empty-state"><strong>目前沒有符合條件的個案</strong><span>換一個狀態篩選看看。</span></div> : <div className="case-list">{visibleCases.map((item, index) => <motion.button layout initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * .045 }} className="case-row" key={item.id} onClick={() => setSelected(item)}><span className={"case-avatar avatar-" + item.status}>{item.status === "red" ? "!" : item.status === "yellow" ? "…" : item.status === "green" ? "✓" : "Ⅱ"}</span><span className="case-main"><strong>{item.label}</strong><small>{item.area}・{item.updatedAt}</small></span><StatusMark status={item.status} /><span className="row-arrow">→</span></motion.button>)}</div>}
        <div className="panel-foot">最後更新：{updated || "—"}（台灣時間）</div>
      </section>
      <section className="panel map-panel"><div className="panel-heading"><div><span className="eyebrow">AREA VIEW</span><h2>社區概況</h2></div><span className="map-tag">里界地圖</span></div>
        <div className="dashboard-map" role="region" aria-label="可縮放的台北里鄰示意底圖">
          <div className="dashboard-map-content" style={{ transform: `translate(${mapOffset.x}px, ${mapOffset.y}px) scale(${mapZoom})` }} onPointerDown={(event) => { mapDrag.current = { pointerX: event.clientX, pointerY: event.clientY, offsetX: mapOffset.x, offsetY: mapOffset.y }; event.currentTarget.setPointerCapture(event.pointerId); }} onPointerMove={(event) => { if (!mapDrag.current) return; setMapOffset({ x: mapDrag.current.offsetX + event.clientX - mapDrag.current.pointerX, y: mapDrag.current.offsetY + event.clientY - mapDrag.current.pointerY }); }} onPointerUp={() => { mapDrag.current = null; }} onPointerCancel={() => { mapDrag.current = null; }}>
          <TaipeiAreaMap cases={scopedCases.filter((item) => filter === "all" || item.status === filter)} areas={areaScope ? [areaScope] : [...new Set(scopedCases.map((item) => item.area))]} />
          </div>
          <div className="map-zoom-controls" role="group" aria-label="地圖縮放控制"><button type="button" onClick={() => setMapZoom((zoom) => Math.min(3, Number((zoom + 0.25).toFixed(2))))} aria-label="放大地圖" disabled={mapZoom >= 3}>＋</button><span aria-live="polite">{Math.round(mapZoom * 100)}%</span><button type="button" onClick={() => setMapZoom((zoom) => Math.max(1, Number((zoom - 0.25).toFixed(2))))} aria-label="縮小地圖" disabled={mapZoom <= 1}>−</button><button type="button" onClick={() => { setMapZoom(1); setMapOffset({ x: 0, y: 0 }); }}>重設</button></div>
        </div>
        <p className="map-source-note">點位代表里別，無法用來定位長者住址。圖資來源：<a href="https://data.taipei/dataset/detail?id=6b17b31d-4e16-495e-95b1-9fd1f47c80d8" target="_blank" rel="noreferrer">臺北市政府資料大平臺</a>。</p>
        <div className="map-legend"><span><i className="legend-dot red" />緊急</span><span><i className="legend-dot yellow" />待關懷</span><span><i className="legend-dot green" />平安</span><span><i className="legend-dot gray" />暫停</span></div>
      </section>
    </div>
    <section className="schedule-panel"><div><span className="eyebrow">DAILY CHECK-IN</span><h2>每日關懷時間軸</h2><p>依核定需求使用台灣時間；此為示範流程，未連接通知服務。</p></div><div className="timeline"><span><i />09:00<span>回報截止</span></span><b /><span><i />09:30<span>LINE 提醒</span></span><b /><span><i />10:00<span>語音提醒</span></span><b /><span><i />11:00<span>轉為黃燈</span></span></div></section>
    <p className="dashboard-footnote">目前以虛構資料展示畫面。正式上線前須另行建置登入、資料庫、權限控管、加密與通知服務。</p>
  </main>
  {selected && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}><section className="case-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close" autoFocus onClick={() => setSelected(null)} aria-label="關閉">×</button><span className="eyebrow">示範案件・{selected.id}</span><h2 id="modal-title">{selected.label}</h2><StatusMark status={selected.status} /><p className="modal-description">{selected.detail}</p><div className="modal-meta"><span>示範區域</span><strong>{selected.area}</strong><span>更新時間</span><strong>{selected.updatedAt}</strong></div>{selected.status === "red" && <button className="button button-dark modal-action" onClick={() => void claim(selected)} disabled={claiming}>{claiming ? "處理中…" : selected.claimedBy ? "已由 " + selected.claimedBy + " 認領" : "我已接手處理"} <span>→</span></button>}<DemoNotice>不含真實身分或住址；此示範按鈕不會通知任何人。</DemoNotice></section></div>}
  </PageFrame>;
}
