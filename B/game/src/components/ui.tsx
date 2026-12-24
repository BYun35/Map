"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";

const taipeiClockFormatter = new Intl.DateTimeFormat("zh-TW", {
  timeZone: "Asia/Taipei",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function LiveClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return <span className="live-clock"><span className="live-clock-label">現在時間・GMT+8</span><time dateTime={now?.toISOString()}>{now ? taipeiClockFormatter.format(now) : "--:--:--"}</time></span>;
}

export function BrandMark() {
  return <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><path d="M7 30.5 14.2 9l7.2 21.5L26 17l7 13.5" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /><circle cx="14.2" cy="9" r="3.4" fill="currentColor" /><circle cx="26" cy="17" r="3.4" fill="currentColor" /></svg></span>;
}
export function AppHeader({ active, mode = "service" }: { active?: "elder" | "care"; mode?: "service" | "demo" }) {
  const [language, setLanguage] = useState("zh-TW");
  const [speechStatus, setSpeechStatus] = useState("");

  function speakPage() {
    if (!("speechSynthesis" in window)) { setSpeechStatus("此瀏覽器不支援語音朗讀，請使用畫面上的文字操作。"); return; }
    const main = document.querySelector("main");
    if (!main) { setSpeechStatus("找不到可朗讀的內容，請使用畫面上的文字操作。"); return; }
    const copy = main.cloneNode(true) as HTMLElement;
    copy.querySelectorAll("input,textarea,select,script,style,[data-private]").forEach((element) => element.remove());
    const text = (copy.innerText || copy.textContent || "").replace(/\s+/g, " ").trim();
    if (!text) { setSpeechStatus("目前沒有可朗讀的內容。"); return; }
    const utterance = new SpeechSynthesisUtterance(text.slice(0, 5000));
    const voices = window.speechSynthesis.getVoices();
    if (language === "nan-TW") {
      const taiwaneseVoice = voices.find((voice) => voice.lang.toLowerCase().startsWith("nan"));
      if (taiwaneseVoice) { utterance.voice = taiwaneseVoice; utterance.lang = taiwaneseVoice.lang; setSpeechStatus("正在以台語語音朗讀。"); }
      else { utterance.lang = "zh-TW"; setSpeechStatus("此瀏覽器沒有台語語音，已改用預設國語語音；內容也可直接閱讀。"); }
    } else {
      utterance.lang = "zh-TW";
      const mandarinVoice = voices.find((voice) => voice.lang.toLowerCase().startsWith("zh-tw"));
      if (mandarinVoice) utterance.voice = mandarinVoice;
      setSpeechStatus("正在以國語語音朗讀。");
    }
    utterance.onerror = () => setSpeechStatus("語音朗讀未完成，請使用畫面上的文字操作。");
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  return <header className="site-header"><Link className="brand" href="/" aria-label="Map 社區安心守望首頁"><BrandMark /><span className="brand-copy"><strong>Map</strong><small>社區安心守望</small></span></Link><nav className="top-nav" aria-label="主要導覽"><Link className={active === "elder" ? "nav-link active" : "nav-link"} href="/check-in/demo">長者服務</Link><Link className={active === "care" ? "nav-link active" : "nav-link"} href="/care">關懷者入口</Link><Link className="nav-link" href="/neighbor-report">異常通報</Link><Link className="nav-link" href="/demo">課堂展示</Link></nav><div className="assist-tools"><LiveClock /><label><span className="sr-only">語音朗讀語言</span><select value={language} onChange={(event) => setLanguage(event.target.value)} aria-label="語音朗讀語言"><option value="zh-TW">國語</option><option value="nan-TW">台語</option></select></label><button type="button" onClick={speakPage}>朗讀本頁</button><span className="demo-badge"><i />{mode === "demo" ? "課堂展示" : "尚未正式啟用"}</span><span className="sr-only" role="status" aria-live="polite">{speechStatus}</span></div></header>;
}
export function PageFrame({ children, active, mode = "service" }: { children: ReactNode; active?: "elder" | "care"; mode?: "service" | "demo" }) {
  return <div className="app-frame"><AppHeader active={active} mode={mode} />{children}<footer className="site-footer"><span>讓關懷更近一點</span><span>Map 社區安心守望{mode === "demo" ? "・課堂展示" : "・服務尚未正式啟用"}</span></footer>{mode === "demo" && <DemoViewSwitcher active={active} />}</div>;
}
export function StatusMark({ status }: { status: "green" | "yellow" | "red" | "gray" }) {
  const labels = { green: "平安", yellow: "待關懷", red: "緊急", gray: "暫停" };
  const symbols = { green: "✓", yellow: "!", red: "!", gray: "Ⅱ" };
  return <span className={"status-mark status-" + status}><span aria-hidden="true">{symbols[status]}</span>{labels[status]}</span>;
}
export function DemoNotice({ children }: { children: ReactNode }) {
  return <p className="demo-notice"><span aria-hidden="true">ⓘ</span>{children}</p>;
}

function DemoViewSwitcher({ active }: { active?: "elder" | "care" }) {
  return <nav className="view-switcher" aria-label="示範畫面切換"><span>課堂展示</span><Link href="/demo/check-in" aria-current={active === "elder" ? "page" : undefined}>長者</Link><Link href="/demo/care" aria-current={active === "care" ? "page" : undefined}>關懷者</Link></nav>;
}

