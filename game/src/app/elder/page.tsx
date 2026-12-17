"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageFrame, DemoNotice } from "@/components/ui";

export default function ElderPage() {
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [completedAt, setCompletedAt] = useState("");

  useEffect(() => {
    const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Taipei", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    const timer = window.setTimeout(() => {
      if (localStorage.getItem("map-demo-checkin-day") === day) {
        setChecked(true);
        setMessage("今日已完成報平安，謝謝你的回報。");
        setCompletedAt(localStorage.getItem("map-demo-checkin-time") || "");
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function checkIn() {
    if (busy) return;
    if (checked) {
      setMessage("今日已完成報平安，謝謝你的回報。");
      return;
    }
    setBusy(true); setMessage("");
    try {
      const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Taipei", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
      const storageKey = `map-demo-checkin-key-${day}`;
      const key = localStorage.getItem(storageKey) || crypto.randomUUID();
      localStorage.setItem(storageKey, key);
      const response = await fetch("/api/demo", { method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": key }, body: JSON.stringify({ action: "checkin", day }) });
      const result = await response.json();
      if (response.status === 409 || response.ok) {
        const time = result.createdAtUtc ? new Date(result.createdAtUtc).toLocaleTimeString("zh-TW", { timeZone: "Asia/Taipei", hour: "2-digit", minute: "2-digit" }) : localStorage.getItem("map-demo-checkin-time") || "";
        setChecked(true);
        setMessage(response.status === 409 ? "今日已完成報平安，謝謝你的回報。" : "今天已報平安，謝謝你讓大家放心。");
        if (time) { setCompletedAt(time); localStorage.setItem("map-demo-checkin-time", time); }
        localStorage.setItem("map-demo-checkin-day", day);
      }
      else setMessage(result.error || "目前無法送出，請稍後再試。");
    } catch { setMessage("目前無法連線，請檢查網路後再試。"); }
    finally { setBusy(false); }
  }

  return <PageFrame active="elder"><main className="inner-page elder-page">
    <Link className="back-link" href="/">← 回首頁</Link>
    <div className="elder-intro"><span className="eyebrow"><span className="eyebrow-dot" />長者服務</span><h1>您好，今天還好嗎？</h1><p>選一個最符合你現在狀況的按鈕，我們會陪你一起處理。</p></div>
    <div className="elder-action-list">
      <button className="elder-action action-safe" onClick={checkIn} disabled={busy}><span className="action-symbol" aria-hidden="true">✓</span><span className="action-copy"><strong>{busy ? "正在送出…" : checked ? "今天已報平安" : "我今天很好，報平安"}</strong><small>輕輕一按，讓關心你的人知道你平安</small></span><span className="action-chevron" aria-hidden="true">→</span></button>
      <Link className="elder-action action-help" href="/report"><span className="action-symbol" aria-hidden="true">＋</span><span className="action-copy"><strong>我需要協助</strong><small>有些狀況想告訴關懷者，請他們聯絡我</small></span><span className="action-chevron" aria-hidden="true">→</span></Link>
      <Link className="elder-action action-emergency" href="/emergency"><span className="action-symbol" aria-hidden="true">!</span><span className="action-copy"><strong>緊急求助</strong><small>啟動 5 秒確認；示範頁不會撥打電話</small></span><span className="action-chevron" aria-hidden="true">→</span></Link>
    </div>
    <div className="elder-feedback" aria-live="polite">{message && <><span className={checked ? "feedback-check" : "feedback-alert"}>{checked ? "✓" : "!"}</span><strong>{message}</strong>{checked && completedAt && <span>回報時間：{completedAt}（台灣時間）</span>}</>}</div>
    <div className="info-card"><span className="info-icon">i</span><p><strong>需要立即的緊急協助？</strong><br />本示範網站不會撥打電話。若遇緊急狀況，請使用手機的電話功能自行撥打 119。</p></div>
    <DemoNotice>示範模式：報平安資料只存在暫時的示範服務中，重新啟動後會重設。</DemoNotice>
  </main></PageFrame>;
}

