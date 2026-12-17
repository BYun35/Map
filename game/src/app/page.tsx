import Link from "next/link";
import { AppHeader, BrandMark, DemoNotice } from "@/components/ui";

export default function Home() {
  return (
    <div className="app-frame home-frame">
      <AppHeader />
      <main>
        <section className="hero-wrap">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" />MAP・社區安心守望</div>
            <h1>讓每一聲早安，<br /><em>成為最溫柔的守護網。</em></h1>
            <p className="hero-lede">為長者與社區關懷者打造簡單的平安回報入口。<br />一句回報，讓關心更靠近。</p>
            <div className="home-schedule" aria-label="每日守望時間軸，示範規劃">
              <div className="home-schedule-heading"><strong>每日守望時間軸</strong><span>台灣時間・示範規劃</span></div>
              <div className="home-schedule-grid">
                <div className="schedule-step schedule-checkin"><strong>07:00–09:00</strong><span>平安回報</span></div>
                <div className="schedule-step"><strong>09:30</strong><span>LINE 溫和提醒</span></div>
                <div className="schedule-step"><strong>10:00</strong><span>語音關懷</span></div>
                <div className="schedule-step schedule-alert"><strong>11:00</strong><span>通知關懷網</span></div>
              </div>
            </div>
            <div className="hero-actions">
              <Link className="button button-dark" href="/elder">開始使用 <span aria-hidden="true">↗</span></Link>
              <a className="text-link" href="#choose">先選擇使用身分 <span aria-hidden="true">↓</span></a>
            </div>
          </div>
          <div className="hero-art" aria-label="溫暖社區守護插畫">
            <div className="art-topline"><span>MAP · COMMUNITY CARE</span><span>NEIGHBORHOOD</span></div>
            <svg className="community-scene" viewBox="0 0 360 280" role="img" aria-label="陽光照耀社區房屋，盾牌上的勾號代表守望與平安">
              <circle cx="292" cy="55" r="31" className="scene-sun" />
              <g className="scene-rays"><path d="M292 10v12M292 88v12M247 55h12M325 55h12M260 23l9 9M315 78l9 9M324 23l-9 9M269 78l-9 9" /></g>
              <path className="scene-ground" d="M19 237h322" />
              <path className="scene-road" d="M25 254c54-24 94 11 147-7s89-28 164 2" />
              <path className="scene-house-roof" d="m38 153 66-55 67 55Z" />
              <rect className="scene-house" x="49" y="151" width="110" height="86" rx="5" />
              <rect className="scene-door" x="94" y="188" width="27" height="49" rx="3" />
              <rect className="scene-window" x="62" y="168" width="21" height="21" rx="2" />
              <rect className="scene-window" x="127" y="168" width="21" height="21" rx="2" />
              <rect className="scene-building" x="194" y="133" width="112" height="104" rx="7" />
              <rect className="scene-window" x="210" y="149" width="25" height="25" rx="2" />
              <rect className="scene-window" x="263" y="149" width="25" height="25" rx="2" />
              <rect className="scene-door" x="234" y="190" width="32" height="47" rx="3" />
              <g className="scene-shield" transform="translate(132 119)">
                <path d="M46 3 87 18v37c0 27-20 47-41 58C25 102 5 82 5 55V18Z" />
                <path className="scene-check" d="m27 55 13 13 27-29" />
              </g>
              <path className="scene-heart-line" d="M116 89c42-25 88-25 130 0" />
              <circle className="scene-heart-dot" cx="181" cy="72" r="15" />
              <path className="scene-heart" d="M181 79s-8-5-8-10a4.2 4.2 0 0 1 8-2 4.2 4.2 0 0 1 8 2c0 5-8 10-8 10Z" />
              <g className="scene-tree"><circle cx="25" cy="204" r="18"/><circle cx="44" cy="194" r="15"/><path d="M35 210v27" /></g>
              <g className="scene-tree scene-tree-right"><circle cx="325" cy="206" r="18"/><circle cx="340" cy="195" r="14"/><path d="M333 211v26" /></g>
            </svg>
            <div className="art-caption"><span>✓</span> 綠燈安心 <i>·</i> 黃燈關懷 <i>·</i> 紅燈即刻守望</div>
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
          <div className="neighbor-entry"><span>你是鄰居或路人？</span><Link href="/neighbor-report">免登入提交社區異常通報 <b aria-hidden="true">→</b></Link></div>
          <DemoNotice>目前為課程示範網站，使用虛構資料；尚未連接真實個案、LINE、簡訊或語音服務。</DemoNotice>
        </section>
        <section className="quote-strip"><BrandMark /><p>一個簡單的回報，讓關心不再只是等待。</p><span>CARE STARTS HERE</span></section>
      </main>
    </div>
  );
}
