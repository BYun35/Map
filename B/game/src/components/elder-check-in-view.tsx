"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageFrame, DemoNotice } from "@/components/ui";
import { ArrowRight, Check, HeartHandshake, Leaf, Sun } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { demoSeniors, submitCheckIn } from "@/lib/senior-data";

export default function ElderCheckInView({ name = "王奶奶", token = "demo", mode = "service" }: { name?: string; token?: string; mode?: "service" | "demo" }) {
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [completedAt, setCompletedAt] = useState("");
  const [today, setToday] = useState("今日");
  const [hour, setHour] = useState<number | null>(null);
  const seniorName = demoSeniors.find((item) => item.token === token)?.name ?? name;

  useEffect(() => {
    const now = new Date();
    window.setTimeout(() => { setToday(new Intl.DateTimeFormat("zh-TW", { timeZone: "Asia/Taipei", month: "long", day: "numeric" }).format(now)); setHour(Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Taipei", hour: "2-digit", hourCycle: "h23" }).format(now))); }, 0);
    const senior = demoSeniors.find((item) => item.token === token);
    const timer = window.setTimeout(() => {
      const record = JSON.parse(localStorage.getItem("map-senior-checkins-v1") || "null") as { checkIns?: { senior_id: string; status: string; created_at: string }[] } | null;
      const checkIn = record?.checkIns?.find((item) => item.senior_id === senior?.id && item.status === "safe");
      if (checkIn) { setChecked(true); setMessage("今日已完成報平安，謝謝你的回報。"); setCompletedAt(new Date(checkIn.created_at).toLocaleTimeString("zh-TW", { timeZone: "Asia/Taipei", hour: "2-digit", minute: "2-digit" })); }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [token, seniorName, name]);

  async function checkIn() {
    if (busy) return;
    if (checked) {
      setMessage("今日已完成報平安，謝謝你的回報。");
      return;
    }
    setBusy(true); setMessage("");
    if ("vibrate" in navigator) navigator.vibrate(80);
    try {
      const record = await submitCheckIn(token, "safe");
      const time = new Date(record.created_at).toLocaleTimeString("zh-TW", { timeZone: "Asia/Taipei", hour: "2-digit", minute: "2-digit" });
      setChecked(true); setMessage("今天已報平安，謝謝你讓大家放心。"); setCompletedAt(time);
    } catch (error) { setMessage(error instanceof Error ? error.message : "目前無法連線，請檢查網路後再試。"); }
    finally { setBusy(false); }
  }

  return <PageFrame active="elder" mode={mode}><main className="inner-page elder-page elder-home aurora-elder">
    <Link className="back-link" href="/">← 回首頁</Link>
    <section className="elder-welcome"><span className="elder-sun"><Sun size={25} strokeWidth={1.8} /></span><p className="elder-date">{today}・台灣時間</p><h1>{seniorName}，{hour === null ? "您好" : hour < 11 ? "早安" : hour < 18 ? "午安" : "晚安"}！</h1><p className="elder-subtitle">今天過得還好嗎？輕輕按一下，讓大家放心。</p></section>
    <section className={checked ? "checkin-stage is-complete" : "checkin-stage"} aria-live="polite">
      <AnimatePresence mode="wait">
        {checked ? <motion.div key="done" className="checkin-success" initial={{ opacity: 0, scale: .7, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 180, damping: 16 }}><span className="success-leaf"><Leaf size={30} /></span><span className="checkin-overline">平安訊號已收到</span><h2><Check size={29} strokeWidth={3} />今日已報平安</h2><p>{completedAt ? `今天 ${completedAt} 回報完成` : "謝謝您讓關心您的人放心"}</p><div className="success-decoration" aria-hidden="true">✳</div>{Array.from({ length: 12 }, (_, index) => <motion.i key={index} className="sparkle" style={{ "--sparkle-index": index } as React.CSSProperties} initial={{ opacity: 0, scale: 0, x: 0, y: 0 }} animate={{ opacity: [0, 1, 0], scale: [0, 1, 0], x: Math.cos(index * Math.PI / 6) * 150, y: Math.sin(index * Math.PI / 6) * 130 }} transition={{ duration: .9, delay: .1 }} />)}</motion.div> : <motion.div key="ready" className="checkin-ready" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: .82 }}><span className="checkin-prompt">每天一聲平安，讓關心變得簡單</span><motion.button className="checkin-button" onClick={checkIn} disabled={busy} whileHover={{ scale: 1.035 }} whileTap={{ scale: .94, y: 9 }} transition={{ type: "spring", stiffness: 260, damping: 16 }}><span className="checkin-button-icon"><Check size={32} strokeWidth={2.5} /></span><strong>{busy ? "正在送出…" : "點我報平安"}</strong><span className="checkin-button-hint">按一下就完成</span></motion.button></motion.div>}
      </AnimatePresence>
      {message && !checked && <p className="elder-feedback" role="alert">{message}</p>}
    </section>
    <Link className="elder-contact-link" href="/report"><span className="contact-icon"><HeartHandshake size={24} /></span><span><strong>需要志工聯繫我</strong><small>告訴關懷者您的需要</small></span><ArrowRight className="contact-arrow" size={23} /></Link>
    <div className="info-card elder-safety-note"><span className="info-icon">i</span><p><strong>遇到緊急狀況</strong><br />本示範網站不會撥打電話，請使用手機自行撥打 119。</p></div>
      <DemoNotice>{mode === "demo" ? process.env.NEXT_PUBLIC_SUPABASE_URL ? "課堂展示連線：回報會寫入已設定的示範資料庫。" : "課堂離線展示：虛構回報保存在這部裝置，並即時同步至其他開啟中的分頁。" : "一般使用者介面預覽：目前沒有正式個案資料庫或通知服務；此處回報只使用示範資料，請勿輸入真實個資，也不要依賴網站處理緊急事件。"}</DemoNotice>
  </main></PageFrame>;
}

