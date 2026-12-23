import Link from "next/link";
import { DemoNotice, PageFrame } from "@/components/ui";

export default function CarePortalPage() {
  return <PageFrame active="care"><main className="dashboard-page care-portal">
    <span className="eyebrow"><span className="eyebrow-dot" />關懷者服務入口</span>
    <h1>社區關懷服務</h1>
    <p className="care-portal-lede">提供給家屬、社區管理員、里辦公室與社工的關懷工作入口。</p>
    <section className="care-service-status"><span className="care-status-pill">尚未正式啟用</span><h2>關懷者帳號服務尚未開放</h2><p>目前網站尚未接上正式帳號驗證與個案資料庫，請勿在此輸入真實帳號或個案資料。服務啟用前，請透過你的社區或服務單位既有管道聯絡關懷人員。</p><DemoNotice>這個頁面是一般使用者入口介面預覽。登入、個案查詢和通知功能尚未連接正式服務。</DemoNotice></section>
    <div className="care-portal-actions"><Link className="button button-quiet" href="/">返回服務首頁</Link><Link className="text-link" href="/demo">我是課堂報告者：前往展示專區 →</Link></div>
  </main></PageFrame>;
}
