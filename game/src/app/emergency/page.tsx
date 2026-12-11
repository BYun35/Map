"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PageFrame, DemoNotice } from "@/components/ui";

type EmergencyResult = { caseId: string; phoneStatus: string; notifyStatus: string };

export default function EmergencyPage() {
  const [seconds, setSeconds] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<EmergencyResult | null>(null);
  const [error, setError] = useState("");
  const requestKey = useRef<string | null>(null);

  useEffect(() => {
    if (seconds === null || seconds <= 0 || busy || result) return;
    const timer = window.setTimeout(() => {
      if (seconds === 1) setBusy(true);
      setSeconds(seconds - 1);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [seconds, busy, result]);

  useEffect(() => {
    if (seconds !== 0 || !busy || result) return;
    let cancelled = false;
    void fetch("/api/demo", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": requestKey.current || "emergency-demo",
      },
      body: JSON.stringify({ action: "emergency" }),
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "目前無法建立示範案件。");
        if (!cancelled) setResult(data);
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setError(err.message);
          setSeconds(null);
        }
      })
      .finally(() => {
        if (!cancelled) setBusy(false);
      });
    return () => { cancelled = true; };
  }, [seconds, busy, result]);

  function cancel() {
    setSeconds(null);
    setError("");
  }

  return <PageFrame active="elder"><main className="inner-page emergency-page">
    <Link className="back-link" href="/elder">← 返回長者服務</Link>
    <div className="emergency-card"><div className="emergency-emblem" aria-hidden="true">!</div><span className="eyebrow">緊急求助</span><h1>{result ? "示範案件已建立" : seconds !== null ? "正在確認求助" : "你需要立即協助嗎？"}</h1>
      {!result && seconds === null && <><p className="emergency-lede">按下方按鈕後會開始 5 秒倒數，你可以隨時取消。倒數結束會建立示範案件，不會自動撥打電話或通知真實聯絡人。</p><button className="button button-danger emergency-start" onClick={() => { setError(""); requestKey.current ||= crypto.randomUUID(); setSeconds(5); }}>啟動 5 秒求助倒數 <span>→</span></button></>}
      {seconds !== null && !result && <div className="countdown-panel" aria-live="assertive"><span>求助將於</span><strong>{busy ? "…" : seconds}</strong><span>秒後建立示範案件</span><button className="button button-quiet" onClick={cancel} disabled={busy}>取消倒數</button></div>}
      {error && <p className="form-error" role="alert">{error}</p>}
      {result && <div className="emergency-result" aria-live="polite"><div className="case-number">{result.caseId}</div><div className="result-status-row"><span>119 撥號狀態</span><strong>尚未撥打</strong></div><div className="result-status-row"><span>關懷通知狀態</span><strong>示範模式，未發送</strong></div><div className="result-status-row"><span>定位來源</span><strong>未收集，示範模式</strong></div><p>若你身處緊急狀況，請使用下方按鈕自行撥打 119。</p><a className="button button-danger" href="tel:119">開啟電話撥打 119 <span>↗</span></a></div>}
      {!result && <a className="emergency-direct" href="tel:119">不等倒數，直接開啟電話撥打 119 <span>↗</span></a>}
      <DemoNotice>示範版不會呼叫簡訊、LINE、語音電話或救援系統，也不會傳送 GPS 或健康資料。</DemoNotice>
    </div>
  </main></PageFrame>;
}
