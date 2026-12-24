"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PageFrame, DemoNotice } from "@/components/ui";
import { ArrowRight, Check, HeartHandshake, Leaf, PhoneCall, ShieldCheck, Sun } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { demoSeniors, getSeniorFeed, submitCheckIn } from "@/lib/senior-data";

export default function ElderCheckInView({ name = "王奶奶", token = "demo", mode = "service" }: { name?: string; token?: string; mode?: "service" | "demo" }) {
  const [checked, setChecked] = useState(false);
  const [completionStatus, setCompletionStatus] = useState<"safe" | "need_help">("safe");
  const [activeToken, setActiveToken] = useState(token);
  const randomDemoSelected = useRef(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [completedAt, setCompletedAt] = useState("");
  const [repeatNotice, setRepeatNotice] = useState(false);
  const [previousCheckIn, setPreviousCheckIn] = useState<{ status: "safe" | "need_help"; at: string } | null>(null);
  const [today, setToday] = useState("今日");
  const [hour, setHour] = useState<number | null>(null);
  const seniorName = demoSeniors.find((item) => item.token === activeToken)?.name ?? name;

  useEffect(() => {
    const now = new Date();
    window.setTimeout(() => { setToday(new Intl.DateTimeFormat("zh-TW", { timeZone: "Asia/Taipei", month: "long", day: "numeric" }).format(now)); setHour(Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Taipei", hour: "2-digit", hourCycle: "h23" }).format(now))); }, 0);
    if (mode === "demo" && token === "demo" && !randomDemoSelected.current) {
      randomDemoSelected.current = true;
      const selected = demoSeniors[Math.floor(Math.random() * demoSeniors.length)];
      setActiveToken(selected.token);
    }
    let active = true;
    void getSeniorFeed().then((seniors) => {
      if (!active) return;
      const senior = seniors.find((item) => item.token === activeToken);
      const timestamp = senior?.last_check_in;
      const isToday = timestamp && new Date(timestamp).toLocaleDateString("zh-TW", { timeZone: "Asia/Taipei" }) === new Date().toLocaleDateString("zh-TW", { timeZone: "Asia/Taipei" });
      setPreviousCheckIn(senior && timestamp && isToday && senior.status !== "pending" ? { status: senior.status, at: new Date(timestamp).toLocaleTimeString("zh-TW", { timeZone: "Asia/Taipei", hour: "2-digit", minute: "2-digit" }) } : null);
    }).catch(() => { if (active) setPreviousCheckIn(null); });
    return () => { active = false; };
  }, [activeToken, token, mode, seniorName, name]);

  async function checkIn(status: "safe" | "need_help") {
    if (busy) return;
    if (previousCheckIn?.status === status) {
      setCompletionStatus(status); setCompletedAt(previousCheckIn.at); setRepeatNotice(true); setChecked(true);
      return;
    }
    if (checked) {
      setMessage("今日已完成報平安，謝謝你的回報。");
      return;
    }
    setBusy(true); setMessage("");
    if ("vibrate" in navigator) navigator.vibrate(80);
    try {
      const record = await submitCheckIn(activeToken, status);
      const time = new Date(record.created_at).toLocaleTimeString("zh-TW", { timeZone: "Asia/Taipei", hour: "2-digit", minute: "2-digit" });
      setCompletionStatus(status); setChecked(true); setMessage(status === "safe" ? "今天已報平安，謝謝你讓大家放心。" : "已送出需要協助的訊號，關懷者會看到你的回報。"); setCompletedAt(time);
    } catch (error) { setMessage(error instanceof Error ? error.message : "目前無法連線，請檢查網路後再試。"); }
    finally { setBusy(false); }
  }

  return <PageFrame active="elder" mode={mode}><main className="inner-page elder-page elder-home aurora-elder">
    <Link className="back-link" href="/">← 回首頁</Link>
    <section className="elder-welcome"><span className="elder-sun"><Sun size={25} strokeWidth={1.8} /></span><p className="elder-date">{today}・台灣時間</p><h1>{seniorName}，{hour === null ? "您好" : hour < 11 ? "早安" : hour < 18 ? "午安" : "晚安"}！</h1><p className="elder-subtitle">今天過得還好嗎？輕輕按一下，讓大家放心。</p></section>
    <section className={checked ? "checkin-stage is-complete" : "checkin-stage"} aria-live="polite">
      {!checked && previousCheckIn && <p className="checkin-previous" role="status">{previousCheckIn.status === "safe" ? "今天已報平安" : "今天已送出協助需求"}，時間 {previousCheckIn.at}。再次選擇相同項目可確認紀錄。</p>}
      <AnimatePresence mode="wait">
        {checked ? <motion.div key="done" className="checkin-success" initial={{ opacity: 0, scale: .7, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 180, damping: 16 }}><span className="success-leaf"><Leaf size={30} /></span><span className="checkin-overline">{completionStatus === "safe" ? "平安訊號已收到" : "關懷訊號已送出"}</span><h2><Check size={29} strokeWidth={3} />{completionStatus === "safe" ? "今日已報平安" : "已通知關懷者"}</h2><p>{completedAt ? `今天 ${completedAt} 回報完成` : "謝謝您讓關心您的人放心"}</p><button className="checkin-repeat-button" type="button" onClick={() => setRepeatNotice(true)}>{completionStatus === "safe" ? "再次確認平安" : "再次查看回報"}</button><p className="checkin-repeat-notice" role="status">{repeatNotice ? (completionStatus === "safe" ? "今日已完成報平安，沒有新增重複紀錄。" : "今天的協助需求已送出，沒有新增重複紀錄。") : ""}</p><div className="success-decoration" aria-hidden="true">✳</div>{Array.from({ length: 12 }, (_, index) => <motion.i key={index} className="sparkle" style={{ "--sparkle-index": index } as React.CSSProperties} initial={{ opacity: 0, scale: 0, x: 0, y: 0 }} animate={{ opacity: [0, 1, 0], scale: [0, 1, 0], x: Math.cos(index * Math.PI / 6) * 150, y: Math.sin(index * Math.PI / 6) * 130 }} transition={{ duration: .9, delay: .1 }} />)}</motion.div> : <motion.div key="ready" className="checkin-ready" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: .82 }}><span className="checkin-prompt">今天請選一個最符合你的狀況</span><div className="elder-choice-list"><motion.button className="checkin-button" onClick={() => void checkIn("safe")} disabled={busy} whileHover={{ scale: 1.025 }} whileTap={{ scale: .97, y: 5 }} transition={{ type: "spring", stiffness: 260, damping: 16 }}><span className="checkin-button-icon"><ShieldCheck size={32} strokeWidth={2.5} /></span><strong>{busy ? "正在送出…" : "我今天平安"}</strong><span className="checkin-button-hint">按這裡完成今日回報</span></motion.button><motion.button className="elder-choice-button elder-choice-help" onClick={() => void checkIn("need_help")} disabled={busy} whileHover={{ y: -2 }} whileTap={{ scale: .98 }}><span className="elder-choice-icon"><HeartHandshake size={28} /></span><strong>我需要志工聯繫</strong><small>關懷者會看到你的訊號</small></motion.button><Link className="elder-choice-button elder-choice-emergency" href="/emergency"><span className="elder-choice-icon"><PhoneCall size={27} /></span><strong>我有緊急狀況</strong><small>開啟緊急求助示範頁</small></Link></div></motion.div>}
      </AnimatePresence>
      {message && !checked && <p className="elder-feedback" role="alert">{message}</p>}
    </section>
    {mode === "demo" && <button className="elder-random-button" type="button" onClick={() => { const others = demoSeniors.filter((senior) => senior.token !== activeToken); setActiveToken(others[Math.floor(Math.random() * others.length)]?.token ?? demoSeniors[0].token); setChecked(false); setCompletedAt(""); setRepeatNotice(false); setPreviousCheckIn(null); }}>換一位長者展示</button>}
    {mode !== "demo" && <Link className="elder-contact-link" href="/report"><span className="contact-icon"><HeartHandshake size={24} /></span><span><strong>需要志工聯繫我</strong><small>告訴關懷者您的需要</small></span><ArrowRight className="contact-arrow" size={23} /></Link>}
    <div className="info-card elder-safety-note"><span className="info-icon">i</span><p><strong>遇到緊急狀況</strong><br />本示範網站不會撥打電話，請使用手機自行撥打 119。</p></div>
      <DemoNotice>{mode === "demo" ? process.env.NEXT_PUBLIC_SUPABASE_URL ? "課堂展示連線：回報會寫入已設定的示範資料庫。" : "課堂離線展示：虛構回報保存在這部裝置，並即時同步至其他開啟中的分頁。" : "一般使用者介面預覽：目前沒有正式個案資料庫或通知服務；此處回報只使用示範資料，請勿輸入真實個資，也不要依賴網站處理緊急事件。"}</DemoNotice>
  </main></PageFrame>;
}

