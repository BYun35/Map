"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DemoCase, CareStatus, statusLabels } from "@/lib/demo-data";
import { DemoNotice, PageFrame, StatusMark } from "@/components/ui";

const roles = ["指定家屬", "大樓管理員／保全", "里長／里幹事", "社工／個管師"];
const filters: { key: "all" | CareStatus; label: string }[] = [{ key: "all", label: "全部個案" }, { key: "red", label: "緊急" }, { key: "yellow", label: "待關懷" }, { key: "green", label: "平安" }, { key: "gray", label: "暫停" }];

export default function CarePage() {
  const [cases, setCases] = useState<DemoCase[]>([]);
  const [filter, setFilter] = useState<"all" | CareStatus>("all");
  const [role, setRole] = useState("");
  const [demoAccess, setDemoAccess] = useState(false);
  const [demoEmail, setDemoEmail] = useState("");
  const [demoPassword, setDemoPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [updated, setUpdated] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<DemoCase | null>(null);
  const [claiming, setClaiming] = useState(false);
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
    return () => { window.clearTimeout(initialRefresh); window.clearInterval(interval); };
  }, [refresh, demoAccess]);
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
  const visibleCases = useMemo(() => cases.filter((item) => filter === "all" || item.status === filter).sort((a, b) => ({ red: 0, yellow: 1, green: 2, gray: 3 }[a.status] - { red: 0, yellow: 1, green: 2, gray: 3 }[b.status])), [cases, filter]);
  const counts = { red: cases.filter((item) => item.status === "red").length, yellow: cases.filter((item) => item.status === "yellow").length, green: cases.filter((item) => item.status === "green").length, gray: cases.filter((item) => item.status === "gray").length };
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
    if (demoEmail.trim().toLowerCase() !== "demo@map.test" || demoPassword !== "map-demo-123" || !role) {
      setLoginError("請使用頁面提供的模擬帳號、密碼，並選擇示範身分。");
      return;
    }
    setLoginError("");
    setDemoAccess(true);
  }
  if (!demoAccess) return <PageFrame active="care"><main className="dashboard-page access-gate">
    <span className="eyebrow"><span className="eyebrow-dot" />關懷者專區・模擬登入</span><h1>登入課堂示範帳號</h1><p>帳號、密碼和身分都只是前端假資料，不會建立帳戶、驗證真實身分或保存密碼。</p>
    <label className="role-select-label">模擬電子郵件<input type="email" autoComplete="off" value={demoEmail} onChange={(event) => setDemoEmail(event.target.value)} placeholder="demo@map.test" /></label>
    <label className="role-select-label">模擬密碼<input type="password" autoComplete="new-password" value={demoPassword} onChange={(event) => setDemoPassword(event.target.value)} placeholder="map-demo-123" /></label>
    <label className="role-select-label">模擬檢視身分<select value={role} onChange={(event) => setRole(event.target.value)}><option value="">請選擇</option>{roles.map((item) => <option key={item}>{item}</option>)}</select></label>
    <p className="demo-login-credentials">課堂假帳號：<strong>demo@map.test</strong><br />課堂假密碼：<strong>map-demo-123</strong></p>
    {loginError && <p className="form-error" role="alert">{loginError}</p>}
    <button className="button button-dark" disabled={!role || !demoEmail || !demoPassword} onClick={demoLogin}>模擬登入並查看資料 <span aria-hidden="true">→</span></button>
    <DemoNotice>這不是正式登入或權限驗證。一般鄰居／路人請使用免登入異常通報入口。</DemoNotice>
  </main></PageFrame>;

  return <PageFrame active="care"><main className="dashboard-page">
    <div className="dashboard-heading"><div><span className="eyebrow"><span className="eyebrow-dot" />關懷者專區</span><h1>社區關懷儀表板</h1><p>先看需要優先關心的狀況，再依照你的角色採取行動。</p></div><label className="role-select-label">示範檢視身分<select value={role} onChange={(event) => setRole(event.target.value)}>{roles.map((item) => <option key={item}>{item}</option>)}</select></label></div>
    <DemoNotice>模擬帳號已登入：{demoEmail}（{role}）。示範資料、角色與所有連線狀態都是虛構內容。</DemoNotice>
    <section className="connection-demo" aria-label="服務連線模擬狀態"><div className="connection-demo-heading"><div><span className="eyebrow">SIMULATED CONNECTIONS</span><h2>課堂服務連線演示</h2></div><span className="map-tag">全部為假狀態</span></div><div className="connection-demo-grid">{["登入帳號", "資料庫", "GPS 定位", "LINE 通知", "簡訊", "語音電話"].map((service) => <div className="connection-demo-card" key={service}><span className="connection-demo-dot" aria-hidden="true">✓</span><strong>{service}</strong><small>模擬已連線・未連外</small></div>)}</div><p>這些卡片只展示介面，不會連到服務商、讀取真實定位、儲存資料或發送通知。</p></section>
    <section className="metric-grid" aria-label="示範個案摘要">
      <div className="metric-card metric-red"><span className="metric-label">需要即時留意</span><strong>{counts.red.toString().padStart(2, "0")}</strong><span>緊急案件</span></div><div className="metric-card metric-yellow"><span className="metric-label">今日需關懷</span><strong>{counts.yellow.toString().padStart(2, "0")}</strong><span>尚未回報或新通報</span></div><div className="metric-card metric-green"><span className="metric-label">今日已平安</span><strong>{counts.green.toString().padStart(2, "0")}</strong><span>已完成報平安</span></div><div className="metric-card metric-gray"><span className="metric-label">暫停關懷</span><strong>{counts.gray.toString().padStart(2, "0")}</strong><span>排程暫停中</span></div>
    </section>
    <div className="dashboard-columns">
      <section className="panel cases-panel"><div className="panel-heading"><div><span className="eyebrow">CASE OVERVIEW</span><h2>關懷名單</h2></div><button className="refresh-button" onClick={() => void refresh()} disabled={loading}>↻ <span>立即更新</span></button></div>
        <div className="filter-row" aria-label="案件狀態篩選">{filters.map((item) => <button key={item.key} className={filter === item.key ? "filter-chip active" : "filter-chip"} onClick={() => setFilter(item.key)} aria-pressed={filter === item.key}>{item.label}</button>)}</div>
        {error && <p className="inline-error" role="alert">{error}</p>}
        {loading ? <div className="empty-state"><span className="loading-ring" />正在載入資料…</div> : visibleCases.length === 0 ? <div className="empty-state"><strong>目前沒有符合條件的個案</strong><span>換一個狀態篩選看看。</span></div> : <div className="case-list">{visibleCases.map((item) => <button className="case-row" key={item.id} onClick={() => setSelected(item)}><span className={"case-avatar avatar-" + item.status}>{item.status === "red" ? "!" : item.status === "yellow" ? "…" : item.status === "green" ? "✓" : "Ⅱ"}</span><span className="case-main"><strong>{item.label}</strong><small>{item.area}・{item.updatedAt}</small></span><StatusMark status={item.status} /><span className="row-arrow">→</span></button>)}</div>}
        <div className="panel-foot">最後更新：{updated || "—"}（台灣時間）</div>
      </section>
      <section className="panel map-panel"><div className="panel-heading"><div><span className="eyebrow">AREA VIEW</span><h2>社區概況</h2></div><span className="map-tag">示意地圖</span></div>
        <div className="dashboard-map" role="img" aria-label="虛構示範區域地圖，僅供介面展示">
          <svg viewBox="0 0 520 360" aria-hidden="true"><path d="M-15 68c94 13 103-19 184 1 72 17 98 79 183 55s124-70 180-34" /><path d="M32-8c-3 99 54 128 37 204s-1 115 39 172M176-10c-19 74 23 107 10 178s-38 118-17 203M315-8c-21 73 14 124 14 177s27 111 5 199M452-7c-10 80 19 129 7 192s-17 101 28 173" /><path d="M-10 219c89 15 128-8 207 13s133 51 211 26 99-30 137-20M-12 307c82-12 114 10 177 0s117-42 207-28 119 13 190-10" /><path className="dashboard-park" d="M215 29c39-17 73-10 88 17 15 25-9 53-37 52-40-1-70-38-51-69ZM370 220c34-26 78-10 74 24-3 30-42 49-71 34-23-12-26-40-3-58Z" /></svg>
          {cases.filter((item) => filter === "all" || item.status === filter).map((item, index) => <span key={item.id} className={"map-dot map-dot-" + item.status} style={{ left: (18 + index * 17) % 78 + 8 + "%", top: (24 + index * 19) % 58 + 20 + "%" }} aria-label={statusLabels[item.status]}><i /></span>)}
          <span className="map-area-label area-one">松林里</span><span className="map-area-label area-two">新和里</span><span className="map-area-label area-three">文德里</span>
        </div>
        <div className="map-legend"><span><i className="legend-dot red" />緊急</span><span><i className="legend-dot yellow" />待關懷</span><span><i className="legend-dot green" />平安</span><span><i className="legend-dot gray" />暫停</span></div>
      </section>
    </div>
    <section className="schedule-panel"><div><span className="eyebrow">DAILY CHECK-IN</span><h2>每日關懷時間軸</h2><p>依核定需求使用台灣時間；此為示範流程，未連接通知服務。</p></div><div className="timeline"><span><i />09:00<span>回報截止</span></span><b /><span><i />09:30<span>LINE 提醒</span></span><b /><span><i />10:00<span>語音提醒</span></span><b /><span><i />11:00<span>轉為黃燈</span></span></div></section>
    <p className="dashboard-footnote">目前以虛構資料展示畫面。正式上線前須另行建置登入、資料庫、權限控管、加密與通知服務。</p>
  </main>
  {selected && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}><section className="case-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close" autoFocus onClick={() => setSelected(null)} aria-label="關閉">×</button><span className="eyebrow">示範案件・{selected.id}</span><h2 id="modal-title">{selected.label}</h2><StatusMark status={selected.status} /><p className="modal-description">{selected.detail}</p><div className="modal-meta"><span>示範區域</span><strong>{selected.area}</strong><span>更新時間</span><strong>{selected.updatedAt}</strong></div>{selected.status === "red" && <button className="button button-dark modal-action" onClick={() => void claim(selected)} disabled={claiming}>{claiming ? "處理中…" : selected.claimedBy ? "已由 " + selected.claimedBy + " 認領" : "我已接手處理"} <span>→</span></button>}<DemoNotice>不含真實身分或住址；此示範按鈕不會通知任何人。</DemoNotice></section></div>}
  </PageFrame>;
}


