"use client";

import Link from "next/link";
import { FormEvent, useRef, useState } from "react";
import { PageFrame, DemoNotice } from "@/components/ui";

const categories = ["身體不舒服", "跌倒或受傷", "連續未見到人", "生活狀況異常", "其他"];
export default function ReportPage() {
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [callback, setCallback] = useState(true);
  const [photos, setPhotos] = useState<FileList | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [caseId, setCaseId] = useState("");
  const requestKey = useRef<string | null>(null);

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
    event.preventDefault(); setError("");
    if (!category) return setError("請先選擇需要協助的狀況。");
    if (description.trim().length < 1 || description.trim().length > 500) return setError("補充說明請填寫 1 到 500 個字。");
    const photoError = validatePhotos(photos);
    if (photoError) return setError(photoError);
    setBusy(true);
    requestKey.current = crypto.randomUUID();
    try {
      const response = await fetch("/api/demo", { method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": requestKey.current || crypto.randomUUID() }, body: JSON.stringify({ action: "report", category, description: description.trim(), callback, photoCount: photos?.length || 0 }) });
      const result = await response.json();
      if (!response.ok) setError(result.error || "送出失敗，請稍後再試。"); else setCaseId(result.caseId);
    } catch { setError("連線逾時，請確認網路後再試。"); }
    finally { setBusy(false); }
  }

  return <PageFrame active="elder"><main className="inner-page form-page">
    <Link className="back-link" href="/elder">← 返回長者服務</Link>
    <div className="form-heading"><span className="eyebrow"><span className="eyebrow-dot" />需要協助</span><h1>{caseId ? "已收到你的訊息" : "告訴我們發生什麼事"}</h1><p>{caseId ? "示範案件已建立，關懷者可以在專區看到案件編號。" : "請選擇狀況並簡單描述，我們會讓關懷者知道。"}</p></div>
    {caseId ? <section className="success-panel" aria-live="polite"><span className="success-icon">✓</span><span className="eyebrow">案件受理編號</span><strong className="case-number">{caseId}</strong><p>示範案件已建立。正式網站需連接通知服務後，才能通知真實的關懷者。</p><Link className="button button-dark" href="/elder">返回長者服務</Link></section> :
    <form className="form-card" onSubmit={submit} noValidate>
      <label className="field-label" htmlFor="category">你遇到哪一種狀況？<span>必填</span></label>
      <div id="category" className="choice-grid" role="group" aria-label="需要協助的狀況">{categories.map((item) => <button type="button" key={item} className={category === item ? "choice-chip selected" : "choice-chip"} onClick={() => { setCategory(item); setError(""); }} aria-pressed={category === item}>{item}</button>)}</div>
      <label className="field-label" htmlFor="description">補充說明 <span>1–500 字</span></label><textarea id="description" value={description} maxLength={500} onChange={(event) => setDescription(event.target.value)} placeholder="請用簡單的話說明目前的狀況。" aria-describedby="description-count" /><div className="character-count" id="description-count">{description.length} / 500</div>
      <label className="upload-box" htmlFor="photos"><span className="upload-symbol">＋</span><span><strong>新增照片（選填）</strong><small>最多 3 張，JPG 或 PNG，每張不超過 10MB</small></span><input id="photos" type="file" accept="image/jpeg,image/png" multiple onChange={(event) => { setPhotos(event.target.files); setError(validatePhotos(event.target.files)); }} /></label>
      {photos && photos.length > 0 && <p className="file-list">已選擇 {photos.length} 張照片；示範版不會上傳照片。</p>}
      <label className="check-row"><input type="checkbox" checked={callback} onChange={(event) => setCallback(event.target.checked)} /><span className="fake-check" /><span>我希望關懷者回電聯絡我</span></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions"><Link className="button button-quiet" href="/elder">取消</Link><button className="button button-dark" disabled={busy}>{busy ? "處理中…" : "送出協助需求"} <span>→</span></button></div>
      <DemoNotice>這是示範服務，請勿輸入真實姓名、地址、健康資料或其他個人資訊。</DemoNotice>
    </form>}
  </main></PageFrame>;
}


