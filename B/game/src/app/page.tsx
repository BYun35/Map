import Link from "next/link";
import { AppHeader, BrandMark, DemoNotice } from "@/components/ui";

export default function Home() {
  return (
    <div className="app-frame home-frame">
      <AppHeader />
      <main>
        <section className="hero-wrap">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" />社區關懷・安心守望</div>
            <h1>讓每一聲<br /><em>「我很好」</em>，<br className="mobile-break" />都有人聽見。</h1>
            <p className="hero-lede">一個為長者與社區關懷者設計的安心入口。<br />簡單回報，及時關心，讓彼此照應更容易。</p>
            <div className="hero-actions">
              <Link className="button button-dark" href="/elder">開始使用 <span aria-hidden="true">↗</span></Link>
              <a className="text-link" href="#choose">先選擇使用身分 <span aria-hidden="true">↓</span></a>
            </div>
          </div>
          <div className="hero-art" aria-label="社區關懷示意圖">
            <div className="art-topline"><span>CARE NEARBY</span><span>25°01&apos; N · 121°32&apos; E</span></div>
            <div className="map-sketch">
              <svg viewBox="0 0 580 380" role="img" aria-label="以街區線條和關懷標記呈現的示意地圖">
                <path className="street wide" d="M-10 98C95 106 110 54 192 66s114 91 184 70 117-77 216-46" />
                <path className="street" d="M15 4c7 89 73 139 50 220s-8 118 38 170" />
                <path className="street" d="M186 -8c-15 79 30 112 12 190s-41 133-18 211" />
                <path className="street" d="M320 -12c-26 82 14 124 12 190s26 112 5 210" />
                <path className="street" d="M465 -8c-8 71 26 134 6 199s-20 114 21 191" />
                <path className="street" d="M-10 248c98 17 144-10 220 12s140 54 225 27 117-31 157-20" />
                <path className="street" d="M4 333c74-12 122 8 180 0s125-48 218-29 135 10 190-7" />
                <path className="park" d="M221 40c44-17 71-11 91 20 15 23-5 50-35 51-41 1-76-37-56-71Z" />
                <path className="park" d="M393 231c36-28 85-11 82 28-2 30-44 53-75 36-25-13-29-44-7-64Z" />
                <path className="water" d="M-12 178c79 15 119 35 180 32s103-35 162-27 102 42 158 35 77-23 108-20" />
                <g className="pin pin-one"><circle r="21" /><text y="6">2</text></g><g className="pin pin-two"><circle r="21" /><text y="6">1</text></g><g className="pin pin-three"><circle r="21" /><text y="6">3</text></g>
              </svg>
              <div className="map-stamp" aria-label="Map 社區守望示意章"><strong>MAP</strong><span>NEIGHBORHOOD<br />CARE NETWORK</span><i>✳</i></div>
              <div className="floating-card"><span className="pulse-dot" /><span><strong>今日守望小記</strong><small>3 次平安回報・虛構示範</small></span><b>✦</b></div>
            </div>
            <div className="art-bottomline"><span>社區地圖示意</span><span>資料僅供展示</span></div>
          </div>
        </section>
        <section className="choose-section" id="choose">
          <div className="section-heading">
            <div><span className="eyebrow">WELCOME TO MAP</span><h2>今天想從哪裡開始？</h2></div>
            <p>依照你的身分，選擇最適合的服務入口。</p>
          </div>
          <div className="entry-grid">
            <Link className="entry-card elder-card" href="/elder">
              <div className="entry-card-top"><span className="entry-icon icon-sun">☀</span><span className="entry-arrow">↗</span></div>
              <span className="entry-kicker">FOR OLDER ADULTS</span>
              <h3>我是長者</h3>
              <p>報平安、提出協助需求，或快速聯絡緊急支援。</p>
              <span className="entry-cta">進入長者服務 <b>→</b></span>
            </Link>
            <Link className="entry-card care-card" href="/care">
              <div className="entry-card-top"><span className="entry-icon icon-leaf">⌁</span><span className="entry-arrow">↗</span></div>
              <span className="entry-kicker">FOR CARE NETWORK</span>
              <h3>我是關懷者</h3>
              <p>查看示範社區狀態、回應通報，掌握需要關心的個案。</p>
              <span className="entry-cta">前往關懷者專區 <b>→</b></span>
            </Link>
          </div>
          <div className="care-flow" aria-label="關懷流程示意">
            <div><span>01</span><strong>留下回報</strong><small>用簡單方式說聲平安</small></div><i aria-hidden="true">→</i>
            <div><span>02</span><strong>看見需要</strong><small>關懷者掌握示範狀態</small></div><i aria-hidden="true">→</i>
            <div><span>03</span><strong>彼此照應</strong><small>讓社區關心更靠近</small></div>
          </div>
          <DemoNotice>目前為課程示範網站，使用虛構資料；尚未連接真實個案、LINE、簡訊或語音服務。</DemoNotice>
        </section>
        <section className="quote-strip"><BrandMark /><p>一個簡單的回報，讓關心不再只是等待。</p><span>CARE STARTS HERE</span></section>
      </main>
    </div>
  );
}
