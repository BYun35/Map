# Map｜B 分支工作摘要

## 分工順序

1. A 整理專案需求。
2. C 檢查 A 的需求是否完整，測試報告放在 A。
3. B 依照 C 已通過的需求製作網站，並留在 B 分支。
4. B 完成後交給 C 測試網站；修正後再交 C 重測。

## 本次採用的需求版本

- A 最新提交：441a3ecf3facf8a0920ba4ffc74af7ddce207a44。
- A/BRIEF.md 大小：23,677 bytes、175 行。
- SHA-256：53FFD0BA2CA9F5C767A32FCC8C7D208691D025B261BCBFC21077986D863CD4AF。
- C 測試報告已記錄 8 項 UX/UI 規格審查全數通過；逐項功能測試尚未執行。
- 報告中的來源提交欄位寫 ab30014，但其 SHA-256 與 A 最新 BRIEF.md 相同，因此以檔案雜湊確認採用的內容版本。

## 網站參考

- 影片 01：環境、Next.js、頁面：https://ai-agent-literacy.pages.dev/weeks/week13/#01-setup
- 影片 02：API、GET/POST、狀態碼：https://ai-agent-literacy.pages.dev/weeks/week13/#02-api

影片用來參考 Next.js 架站流程、頁面和 API 的做法；Map 的功能以 BRIEF.md 為準，不照搬教材示範網站。

## 目前實作方式與界線

- game/ 使用 Next.js App Router，提供首頁、長者服務、協助通報、緊急求助和關懷者儀表板。
- 示範 API 使用暫存於記憶體的虛構資料；伺服器重啟會重設。
- 不會把真實個資、定位、照片或健康資料傳送／保存。
- LINE、簡訊、語音電話、資料庫、正式登入、KMS/WORM 等服務未設定；畫面會明確標示示範狀態。
