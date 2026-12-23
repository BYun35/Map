import Link from "next/link";
import { DemoNotice, PageFrame } from "@/components/ui";

const demos = [
  { title: "長者入口", detail: "展示一鍵報平安、完成狀態與跨分頁同步。", href: "/demo/check-in", tag: "長者視角" },
  { title: "關懷者入口", detail: "先以家屬、管理員、里長或社工的示範身分登入，再查看分配給該角色的虛構個案。", href: "/demo/care", tag: "角色登入" },
];

export default function ClassroomDemoPage() {
  return <PageFrame mode="demo"><main className="demo-hub">
    <Link className="back-link" href="/">← 回一般使用者入口</Link>
    <span className="eyebrow"><span className="eyebrow-dot" />CLASSROOM PRESENTATION</span>
    <h1>課堂展示專區</h1>
    <p className="demo-hub-lede">從這裡開啟上課報告要展示的畫面。此區所有個案、帳號、回報結果與通知狀態都是虛構資料。</p>
    <DemoNotice>請勿將展示結果當成真實回報或服務通知。此專案目前沒有正式登入、正式資料庫或外部通知連線；如遇緊急狀況，請直接用手機撥打 119。</DemoNotice>
    <section className="demo-hub-grid" aria-label="課堂展示入口">{demos.map((demo, index) => <article className="demo-hub-card" key={demo.href}><Link className="demo-hub-main-link" href={demo.href}><span>{demo.tag}</span><h2>{demo.title}</h2><p>{demo.detail}</p><strong>開啟展示 <b aria-hidden="true">→</b></strong></Link>{index === 1 && <div className="demo-sub-actions"><Link href="/neighbor-report">社區異常通報流程</Link></div>}</article>)}</section>
  </main></PageFrame>;
}
