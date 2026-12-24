"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { PageFrame, DemoNotice } from "@/components/ui";
import { taipeiVillages } from "@/lib/taipei-villages";

const helpCategories = ["身體不舒服", "跌倒或受傷", "生活狀況異常", "其他"];
const neighborCategories = ["連續兩天沒看到人", "信箱塞滿", "水電狀況異常", "疑似跌倒或精神恍惚", "其他"];
const demoCounties = ["臺北市"];
const demoDistricts: Record<string, string[]> = { 臺北市: Object.keys(taipeiVillages) };
type Recognition = {
  lang: string; continuous: boolean; interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string; confidence: number }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null; onend: (() => void) | null;
  start: () => void; stop: () => void;
};
type SpeechWindow = Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };

export default function ReportFormView( { neighbor = false }: { neighbor?: boolean }) {
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [callback, setCallback] = useState(true);
  const [photos, setPhotos] = useState<FileList | null>(null);
  const [error, setError] = useState("");
  const [errorField, setErrorField] = useState("");
  const [busy, setBusy] = useState(false);
  const [caseId, setCaseId] = useState("");
  const [area, setArea] = useState("");
  const [county, setCounty] = useState("");
  const [district, setDistrict] = useState("");
  const [village, setVillage] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [anonymous, setAnonymous] = useState(true);
  const [reporterName, setReporterName] = useState("");
  const [speechLanguage, setSpeechLanguage] = useState("zh-TW");
  const [speechMessage, setSpeechMessage] = useState("");
  const [draftAvailable, setDraftAvailable] = useState(false);
  const [online, setOnline] = useState(true);
  const [hydrated, setHydrated] = useState(false);
  const requestKey = useRef<string | null>(null);
  const requestBody = useRef("");
  const draftKey = neighbor ? "map-demo-neighbor-report-draft" : "map-demo-elder-report-draft";
  const categories = neighbor ? neighborCategories : helpCategories;
  const completeArea = [county, district, village, streetAddress.trim()].filter(Boolean).join(" ");
  const fieldError = (id: string) => errorField === id && error ? <span className="inline-error" id={`${id}-error`} role="alert">{error}</span> : null;
  const clearFieldError = (id: string) => { if (errorField === id) { setErrorField(""); setError(""); } };

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    const timer = window.setTimeout(() => {
      setOnline(navigator.onLine);
      setDraftAvailable(Boolean(localStorage.getItem(draftKey)));
      setHydrated(true);
      const existingCase = neighbor ? null : new URLSearchParams(window.location.search).get("caseId");
      if (existingCase) void fetch(`/api/demo?caseId=${encodeURIComponent(existingCase)}`, { cache: "no-store" }).then((r) => r.ok ? r.json() : null).then((data) => { if (data?.case?.id) setCaseId(data.case.id); }).catch(() => {});
    }, 0);
    return () => { window.clearTimeout(timer); window.removeEventListener("online", handleOnline); window.removeEventListener("offline", handleOffline); };
  }, [draftKey, neighbor]);

  useEffect(() => {
    if (!hydrated || caseId) return;
    if (category || description || area || completeArea || photos?.length) {
      localStorage.setItem(draftKey, JSON.stringify({ category, description, area, address: { county, district, village, streetAddress }, callback, anonymous, reporterName }));
    }
  }, [hydrated, draftKey, category, description, area, completeArea, county, district, village, streetAddress, callback, anonymous, reporterName, photos, caseId]);

  useEffect(() => {
    const hasDraft = Boolean(category || description || area || completeArea || reporterName || photos?.length);
    if (!hasDraft || caseId) return;
    const protect = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", protect);
    return () => window.removeEventListener("beforeunload", protect);
  }, [category, description, area, completeArea, reporterName, photos, caseId]);

  function restoreDraft() {
    try {
      const draft = JSON.parse(localStorage.getItem(draftKey) || "{}");
      if (typeof draft.category === "string") setCategory(draft.category);
      if (typeof draft.description === "string") setDescription(draft.description);
      if (typeof draft.area === "string") setArea(draft.area);
      if (draft.address && typeof draft.address === "object") {
        const address = draft.address as { county?: unknown; district?: unknown; village?: unknown; streetAddress?: unknown };
        const restoredCounty = typeof address.county === "string" && demoCounties.includes(address.county) ? address.county : "";
        const restoredDistrict = typeof address.district === "string" && demoDistricts[restoredCounty]?.includes(address.district) ? address.district : "";
        const restoredVillage = typeof address.village === "string" && taipeiVillages[restoredDistrict]?.includes(address.village) ? address.village : "";
        setCounty(restoredCounty); setDistrict(restoredDistrict); setVillage(restoredVillage);
        if (typeof address.streetAddress === "string") setStreetAddress(address.streetAddress);
      }
      if (typeof draft.callback === "boolean") setCallback(draft.callback);
      if (typeof draft.anonymous === "boolean") setAnonymous(draft.anonymous);
      if (typeof draft.reporterName === "string") setReporterName(draft.reporterName);
      setDraftAvailable(false);
    } catch { setError("草稿無法讀取，請重新填寫。"); }
  }

  function startSpeechInput() {
    const speechWindow = window as SpeechWindow;
    const Constructor = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!Constructor) { setSpeechMessage("這個瀏覽器不支援語音輸入，請直接打字。語音朗讀仍可由系統輔助功能提供。"); return; }
    const recognition = new Constructor();
    recognition.lang = speechLanguage;
    recognition.continuous = false;
    recognition.interimResults = false;
    let received = false;
    const timeout = window.setTimeout(() => { if (!received) { recognition.stop(); setSpeechMessage("5 秒內沒有辨識到內容，請再試一次，或直接打字。"); } }, 5000);
    recognition.onresult = (event) => {
      const result = event.results[0]?.[0];
      if (!result?.transcript || (result.confidence > 0 && result.confidence < 0.35)) { setSpeechMessage("沒有聽清楚，請再說一次，或直接打字。"); return; }
      received = true;
      setDescription((current) => `${current}${current ? " " : ""}${result.transcript}`.slice(0, 500));
      setSpeechMessage("已填入語音辨識結果，請確認文字正確。");
    };
    recognition.onerror = (event) => setSpeechMessage(event.error === "not-allowed" ? "麥克風權限未開啟，請允許使用麥克風或直接打字。" : "語音輸入沒有完成，請再試一次或直接打字。");
    recognition.onend = () => window.clearTimeout(timeout);
    try { recognition.start(); setSpeechMessage("請在 5 秒內說出內容；你也可以隨時改用打字。"); }
    catch { window.clearTimeout(timeout); setSpeechMessage("目前無法啟動語音輸入，請直接打字。"); }
  }

  function validatePhotos(files: FileList | null) {
    if (!files || files.length === 0) return "";
    if (files.length > 3) return "最多只能附上 3 張照片。";
    for (const file of Array.from(files)) {
      if (!["image/jpeg", "image/png"].includes(file.type)) return "照片格式請使用 JPG 或 PNG。";
      if (file.size > 10 * 1024 * 1024) return "每張照片大小不能超過 10MB。";
    }
    return "";
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setErrorField("");
    if (!online || !navigator.onLine) { setOnline(false); return setError("目前離線，草稿已保留；尚未送出。若有立即危險，請使用手機撥打 119。"); }
    if (neighbor && (!demoCounties.includes(county) || !demoDistricts[county]?.includes(district) || !taipeiVillages[district]?.includes(village) || !streetAddress.trim())) {
      const field = !demoCounties.includes(county) ? "county" : !demoDistricts[county]?.includes(district) ? "district" : !taipeiVillages[district]?.includes(village) ? "village" : "street-address";
      setError(field === "street-address" ? "請填寫虛構道路與門牌號碼。" : "請完成這個地區欄位的選擇。");
      setErrorField(field);
      document.getElementById(field)?.focus();
      return;
    }
    if (neighbor && !anonymous && !reporterName.trim()) { setError("選擇實名通報時，請填寫虛構稱呼。"); setErrorField("reporter-name"); document.getElementById("reporter-name")?.focus(); return; }
    if (!category) { setError("請先選擇需要協助的狀況。"); setErrorField("category"); document.getElementById("category")?.focus(); return; }
    if (description.trim().length < 1 || description.trim().length > 500) { setError("補充說明請填寫 1 到 500 個字。"); setErrorField("description"); document.getElementById("description")?.focus(); return; }
    const photoError = validatePhotos(photos);
    if (photoError) { setError(photoError); document.getElementById("photos")?.focus(); return; }
    setBusy(true);
    const payload = { action: "report", origin: neighbor ? "neighbor" : "elder", area: neighbor ? completeArea : area.trim(), county: neighbor ? county : "", district: neighbor ? district : "", village: neighbor ? village : "", anonymous, reporterName: anonymous ? "" : reporterName.trim(), category, description: description.trim(), callback, photoCount: photos?.length || 0 };
    const serializedPayload = JSON.stringify(payload);
    if (requestBody.current !== serializedPayload) {
      requestBody.current = serializedPayload;
      requestKey.current = crypto.randomUUID();
    }
    try {
      const response = await fetch("/api/demo", { method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": requestKey.current || crypto.randomUUID() }, body: serializedPayload });
      const result = await response.json();
      if (!response.ok) setError(result.error || "送出失敗，請稍後再試。"); else {
        setCaseId(result.caseId); localStorage.removeItem(draftKey);
        if (neighbor && typeof BroadcastChannel !== "undefined") { const channel = new BroadcastChannel("map-demo-reports"); channel.postMessage({ type: "report" }); channel.close(); }
        window.history.replaceState(null, "", neighbor ? window.location.pathname : `?caseId=${encodeURIComponent(result.caseId)}`);
      }
    } catch { setError("連線逾時，尚未確認送出結果。請先用案件編號查詢；若沒有案件編號，可確認後沿用原操作重試。"); }
    finally { setBusy(false); }
  }

  const title = caseId ? "已收到你的訊息" : neighbor ? "提交社區異常通報" : "告訴我們發生什麼事";

  return <PageFrame active={neighbor ? undefined : "elder"} mode="demo"><main className="inner-page form-page">
    <Link className="back-link" href={neighbor ? "/" : "/elder"}>← {neighbor ? "回首頁" : "返回長者服務"}</Link>
    <div className="form-heading"><span className="eyebrow"><span className="eyebrow-dot" />{neighbor ? "鄰里免登入通報" : "需要協助"}</span><h1>{title}</h1><p>{caseId ? "示範案件已建立；這個編號僅供本次展示，不代表真實單位已受理。" : neighbor ? "看到長者可能需要關心的狀況？請提交免登入示範通報。" : "請選擇狀況並簡單描述，讓關懷者知道。"}</p></div>
    {!online && <div className="offline-banner" role="status"><strong>目前離線，尚未送出。</strong><span>草稿保存在這台裝置；恢復連線後請自行確認並送出。如有真正緊急狀況，請用手機撥打 119；課堂模擬頁不會代為撥號。</span></div>}
    {draftAvailable && !caseId && <div className="draft-banner" role="status"><span>找到這台裝置上未送出的示範草稿。</span><button type="button" onClick={restoreDraft}>載入草稿</button></div>}
    {caseId ? <section className="success-panel" aria-live="polite"><span className="success-icon">✓</span><span className="eyebrow">示範案件編號</span><strong className="case-number">{caseId}</strong><p>示範案件已建立。正式網站需連接通知服務後，才能通知真實的關懷者。</p><Link className="button button-dark" href={neighbor ? "/" : "/elder"}>{neighbor ? "返回首頁" : "返回長者服務"}</Link></section> :
    <form className="form-card" onSubmit={submit} noValidate>
      {neighbor && <>
        <label className="field-label">事件地點 <span>必填・請使用虛構資料</span></label>
        <div className="address-select-grid">
          <label htmlFor="county">縣市<select id="county" value={county} aria-invalid={errorField === "county"} onChange={(event) => { setCounty(event.target.value); setDistrict(""); setVillage(""); clearFieldError("county"); }}><option value="">選擇縣市</option>{demoCounties.map((item) => <option key={item} value={item}>{item}</option>)}</select>{fieldError("county")}</label>
          <label htmlFor="district">行政區<select id="district" value={district} aria-invalid={errorField === "district"} disabled={!county} onChange={(event) => { setDistrict(event.target.value); setVillage(""); clearFieldError("district"); }}><option value="">選擇行政區</option>{(demoDistricts[county] ?? []).map((item) => <option key={item} value={item}>{item}</option>)}</select>{fieldError("district")}</label>
          <label htmlFor="village">里<select id="village" value={village} aria-invalid={errorField === "village"} disabled={!district} onChange={(event) => { setVillage(event.target.value); clearFieldError("village"); }}><option value="">{district ? `選擇${district}的里` : "請先選行政區"}</option>{(taipeiVillages[district] ?? []).map((item) => <option key={item} value={item}>{item}</option>)}</select>{fieldError("village")}</label>
        </div>
        <small>里名依<a href="https://li.taipei/Default.aspx#%E6%9D%BE%E5%B1%B1%E5%8D%80" target="_blank" rel="noreferrer">臺北市鄰里服務網</a>公開資料；道路與門牌請填虛構資料。</small>
        <label className="field-label" htmlFor="street-address">道路名稱與門牌號碼 <span>必填・虛構地址</span></label>
        <input id="street-address" value={streetAddress} aria-invalid={errorField === "street-address"} maxLength={100} onChange={(event) => { setStreetAddress(event.target.value); clearFieldError("street-address"); }} placeholder="例如：示範路 123 號（虛構地址）" />{fieldError("street-address")}
        {!anonymous && <><label className="field-label" htmlFor="reporter-name">通報者稱呼 <span>必填・請使用虛構資料</span></label><input id="reporter-name" value={reporterName} maxLength={40} onChange={(event) => { setReporterName(event.target.value); clearFieldError("reporter-name"); }} placeholder="請勿輸入真實姓名" />{fieldError("reporter-name")}</>}
      </>}
      <label className="field-label" htmlFor="category">{neighbor ? "你看到哪一種狀況？" : "你遇到哪一種狀況？"}<span>必填</span></label>
      <div id="category" className="choice-grid" role="group" aria-label="需要協助的狀況" tabIndex={-1}>{categories.map((item) => <button type="button" key={item} className={category === item ? "choice-chip selected" : "choice-chip"} onClick={() => { setCategory(item); clearFieldError("category"); }} aria-pressed={category === item}>{item}</button>)}</div>{fieldError("category")}
      <label className="field-label" htmlFor="description">{neighbor ? "異常狀況說明" : "補充說明"} <span>1–500 字</span></label><textarea id="description" value={description} maxLength={500} onChange={(event) => { setDescription(event.target.value); clearFieldError("description"); }} placeholder="請用簡單的話說明目前的狀況。" aria-describedby="description-count" />{fieldError("description")}<div className="character-count" id="description-count">{description.length} / 500</div>
      <div className="speech-tools"><label htmlFor="speech-language">語音辨識語言</label><select id="speech-language" value={speechLanguage} onChange={(event) => setSpeechLanguage(event.target.value)}><option value="zh-TW">國語</option><option value="nan-TW">台語</option></select><button type="button" className="button button-quiet" onClick={startSpeechInput}>語音輸入</button></div>{speechMessage && <p className="speech-message" role="status">{speechMessage}</p>}
      <label className="upload-box" htmlFor="photos"><span className="upload-symbol">＋</span><span><strong>新增照片（選填）</strong><small>最多 3 張，JPG 或 PNG，每張不超過 10MB</small></span><input id="photos" type="file" accept="image/jpeg,image/png" multiple onChange={(event) => { setPhotos(event.target.files); setErrorField(""); setError(validatePhotos(event.target.files)); }} /></label>
      {photos && photos.length > 0 && <p className="file-list">已選擇 {photos.length} 張照片；示範版不會上傳照片。</p>}
      {neighbor ? <label className="check-row"><input type="checkbox" checked={anonymous} onChange={(event) => setAnonymous(event.target.checked)} /><span className="fake-check" /><span>匿名提交（示範資料不會保存聯絡方式）</span></label> : <label className="check-row"><input type="checkbox" checked={callback} onChange={(event) => setCallback(event.target.checked)} /><span className="fake-check" /><span>我希望關懷者回電聯絡我</span></label>}
      {error && !errorField && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions"><Link className="button button-quiet" href={neighbor ? "/" : "/elder"}>取消</Link><button className="button button-dark" disabled={busy}>{busy ? "處理中…" : neighbor ? "提交示範通報" : "送出協助需求"} <span>→</span></button></div>
      <DemoNotice>{neighbor ? "課程示範版暫存行政區與里別供關懷者查看，不保存道路門牌、說明、照片或身分，也不會通知真實單位。請勿輸入真實姓名、地址或其他個資。" : "這是示範服務，請勿輸入真實姓名、地址、健康資料或其他個人資訊；照片不會上傳。"}</DemoNotice>
    </form>}
  </main></PageFrame>;
}

