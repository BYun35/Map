import type { ReactNode } from "react";
import Link from "next/link";

export function BrandMark() {
  return <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><path d="M7 30.5 14.2 9l7.2 21.5L26 17l7 13.5" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /><circle cx="14.2" cy="9" r="3.4" fill="currentColor" /><circle cx="26" cy="17" r="3.4" fill="currentColor" /></svg></span>;
}
export function AppHeader({ active }: { active?: "elder" | "care" }) {
  return <header className="site-header"><Link className="brand" href="/" aria-label="Map 社區安心守望首頁"><BrandMark /><span className="brand-copy"><strong>Map</strong><small>社區安心守望</small></span></Link><nav className="top-nav" aria-label="主要導覽"><Link className={active === "elder" ? "nav-link active" : "nav-link"} href="/elder">長者服務</Link><Link className={active === "care" ? "nav-link active" : "nav-link"} href="/care">關懷者專區</Link><span className="demo-badge"><i />示範模式</span></nav></header>;
}
export function PageFrame({ children, active }: { children: ReactNode; active?: "elder" | "care" }) {
  return <div className="app-frame"><AppHeader active={active} />{children}<footer className="site-footer"><span>讓關懷更近一點</span><span>Map 社區安心守望・課程示範版</span></footer></div>;
}
export function StatusMark({ status }: { status: "green" | "yellow" | "red" | "gray" }) {
  const labels = { green: "平安", yellow: "待關懷", red: "緊急", gray: "暫停" };
  const symbols = { green: "✓", yellow: "!", red: "!", gray: "Ⅱ" };
  return <span className={"status-mark status-" + status}><span aria-hidden="true">{symbols[status]}</span>{labels[status]}</span>;
}
export function DemoNotice({ children }: { children: ReactNode }) {
  return <p className="demo-notice"><span aria-hidden="true">ⓘ</span>{children}</p>;
}

