# A 分支 `game/` 阻塞補充驗收結果

測試日期：2026-12-17（Asia/Taipei）  
測試規格：根目錄 `TESTS.md`  
測試目標：在不修改既有程式、規格與既有報告的前提下，處理第 14 份報告可解決的驗證阻塞。

## 本次範圍

本次只處理可由本機測試驗證的 P-002 部分：

- 響應式 CSS 與手機版版面規則
- 鍵盤焦點樣式與可操作語意
- 表單標籤、錯誤提示、狀態訊息與圖片／地圖替代文字
- 主要路由、重新整理所需的 HTTP 可達性
- lint 與 production build

P-001 的正式登入、伺服器端權限、資料庫、通知與定位服務仍沒有測試環境，未宣稱已解決。

## 執行環境

| 項目 | 結果 |
|---|---|
| 測試網址 | `http://127.0.0.1:3000/` |
| 啟動方式 | `pnpm --dir .\\game dev --hostname 127.0.0.1 --port 3000` |
| 作業系統 | Windows |
| Node／pnpm | Node `v24.24.0`、pnpm `11.25.0` |
| A 分支提交 | `c887cfa2f8b03bca9beeaa943c5212df390f01e9` |

## 測試結果

### TC-015-001：主要路由 HTTP 可達性

- 對應 `TESTS.md`：TC-001、TC-003、TC-004
- 操作：以本機 HTTP 請求檢查 `/`、`/elder`、`/care`、`/neighbor-report`、`/report`、`/emergency`、`/api/demo`。
- 實際結果：全部回應 HTTP 200；頁面路由回傳 `text/html`，API 回傳 `application/json`。
- 結果：**通過**

### TC-015-002：手機／窄螢幕響應式規則靜態驗證

- 對應 `TESTS.md`：E 類桌面版與手機版檢查
- 操作：檢查 `src/app/globals.css` 的 `@media (max-width: 900px)`、`650px`、`640px`、`480px` 規則。
- 實際結果：已定義窄螢幕的單欄主視覺、導覽換行、表單寬度、儀表板欄位、地圖高度、時間軸與按鈕尺寸調整；另有 `viewport` 設定於 `public/offline.html`。
- 結果：**部分通過**
- 限制：目前瀏覽器自動化連線在本回合不可用，無法以實際手機 viewport 截圖確認是否有文字截斷、重疊或水平溢出，因此不能宣稱完整手機驗收通過。

### TC-015-003：鍵盤焦點與可及性語意靜態驗證

- 對應 `TESTS.md`：鍵盤操作、焦點順序、錯誤訊息與欄位關聯
- 操作：檢查 JSX 與 CSS 中的原生 `button`、`a`、`input`、`textarea`、`select`、`label`、`aria-label`、`aria-live`、`role="alert"`、`role="dialog"` 及 `:focus-visible`。
- 實際結果：
  - 全域有 `button:focus-visible`、`a:focus-visible`、表單控制項焦點外框。
  - 表單欄位使用 `label`／`htmlFor` 或可讀標籤。
  - 錯誤提示使用 `role="alert"`，載入／成功／語音狀態使用 `role="status"` 或 `aria-live`。
  - 對話框使用 `role="dialog"`、`aria-modal`、`aria-labelledby`。
  - 互動元件主要使用原生可聚焦元素。
- 結果：**部分通過**
- 限制：未能在實際瀏覽器中逐一按 Tab 驗證焦點順序與焦點是否被視窗遮擋。

### TC-015-004：lint 與 production build

- 對應 `TESTS.md`：基本啟動與頁面檢查
- 操作：執行 `pnpm --dir .\\game lint` 與 `pnpm --dir .\\game build`。
- 實際結果：兩項皆完成且 exit code 0；Next.js 成功產生 `/`、`/elder`、`/care`、`/emergency`、`/neighbor-report`、`/report`、`/api/demo` 路由。
- 結果：**通過**

## 阻塞狀態更新

| 問題 | 本次結果 | 說明 |
|---|---|---|
| P-001 正式服務環境 | **仍阻塞** | 沒有正式登入、資料庫、權限、通知、定位供應商與測試帳號；測試工具無法替代這些外部條件。 |
| P-002 手機／鍵盤／可及性 | **部分解除** | 已完成可重現的靜態與 HTTP 驗證；實際 viewport、逐一 Tab 與跨瀏覽器驗證仍因瀏覽器自動化環境不可用而阻塞。 |

## 總結

| 項目 | 結果 |
|---|---|
| 本次測試案例 | 4 |
| 通過 | 2 |
| 部分通過 | 2 |
| 失敗 | 0 |
| 阻塞 | 1（P-001）；P-002 尚有環境限制 |
| 是否修改既有檔案 | 否；只新增本報告 |
| 最終結論 | 已解除可由靜態檢查與本機驗證處理的部分；不能宣稱完整驗收或正式服務阻塞已解決 |

## 尚需使用者提供／決定

1. 正式服務整合環境、測試帳號與權限矩陣，才能處理 P-001。
2. 可用的瀏覽器自動化環境或指定測試瀏覽器，才能完成 P-002 剩餘的手機 viewport、鍵盤流程、跨瀏覽器與截圖證據。

