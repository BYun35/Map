"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PageFrame, DemoNotice } from "@/components/ui";

type EmergencyResult = { caseId: string; phoneStatus: string; notificationStatus: string; locationStatus: string };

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
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10000);
    void fetch("/api/demo", {
      method: "POST",
      signal: controller.signal,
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
          setError(err.name === "AbortError" ? "連線逾時，尚未確認案件結果。請沿用相同操作識別碼重新查詢或重試。" : err.message);
          setSeconds(null);
        }
      })
      .finally(() => {
        window.clearTimeout(timeout);
        if (!cancelled) setBusy(false);
      });
    return () => { cancelled = true; window.clearTimeout(timeout); controller.abort(); };
  }, [seconds, busy, result]);

  useEffect(() => {
    const existingCase = new URLSearchParams(window.location.search).get("caseId");
    if (!existingCase) return;
    void fetch(`/api/demo?caseId=${encodeURIComponent(existingCase)}`, { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (data?.case?.id) setResult({ caseId: data.case.id, phoneStatus: "not_applicable", notificationStatus: "not_applicable", locationStatus: "not_applicable" }); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (result?.caseId) window.history.replaceState(null, "", `?caseId=${encodeURIComponent(result.caseId)}`);
  }, [result]);

  function cancel() {
    setSeconds(null);
    setError("");
  }

  return <PageFrame active="elder"><main className="inner-page emergency-page">
    <Link className="back-link" href="/elder">← 返回長者服務</Link>
    <div className="emergency-card"><div className="emergency-emblem" aria-hidden="true">!</div><span className="eyebrow">緊急求助</span><h1>{result ? "示範案件已建立" : seconds !== null ? "正在確認求助" : "你需要立即協助嗎？"}</h1>
      {!result && seconds === null && <><p className="emergency-lede">按下方按鈕會開始 5 秒可取消倒數。這是課程示範，只會建立虛構案件，不會真的撥號、通知或收集定位。</p><button className="button button-danger emergency-start" onClick={() => { setError(""); requestKey.current ||= crypto.randomUUID(); setSeconds(5); }}>開始 5 秒確認 <span>→</span></button></>}
      {seconds !== null && !result && <div className="countdown-panel" aria-live="assertive"><span>求助將於</span><strong>{busy ? "…" : seconds}</strong><span>秒後建立示範案件</span><button className="button button-quiet" onClick={cancel} disabled={busy}>取消倒數</button></div>}
      {error && <><p className="form-error" role="alert">{error}</p><button className="button button-quiet" onClick={() => { setError(""); setSeconds(5); }}>沿用同一識別碼重新確認</button><p className="emergency-direct">有立即危險時，請 <a href="tel:119">直接撥打 119</a>，不要等待示範服務。</p></>}
      {result && <div className="emergency-result" aria-live="polite"><div className="case-number">案件編號：{result.caseId}</div><div className="result-status-row"><span>119 撥號狀態</span><strong>{result.phoneStatus === "not_applicable" ? "未撥打（示範版）" : result.phoneStatus}</strong></div><div className="result-status-row"><span>後端通知狀態</span><strong>{result.notificationStatus === "not_applicable" ? "未發送（示範版）" : result.notificationStatus}</strong></div><div className="result-status-row"><span>定位來源</span><strong>{result.locationStatus === "not_applicable" ? "未收集（示範版）" : result.locationStatus}</strong></div><p>這筆案件只存在示範服務中。若有立即危險，請直接聯絡緊急服務。</p><a className="button button-danger emergency-call" href="tel:119">使用電話撥打 119 <span aria-hidden="true">↗</span></a></div>}
      {!result && <p className="emergency-direct">遇到立即危險，請直接撥打 <a href="tel:119">119</a>。啟動示範倒數不會替你撥號。</p>}
      <DemoNotice>示範版不會呼叫簡訊、LINE、語音電話或救援系統，也不會傳送 GPS 或健康資料。</DemoNotice>
    </div>
  </main></PageFrame>;
}
