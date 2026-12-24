# Map 網站示範版

本目錄是 B 分支的網站，使用 Next.js App Router、TypeScript 和 Tailwind CSS。

## 啟動

需要 Node.js 20.9 以上版本；本專案使用 `pnpm@11.25.0`。如果電腦沒有 Node.js，先安裝 Node.js，再開啟新的 PowerShell 視窗。

    node --version
    npm install --global pnpm@11.25.0
    pnpm --version
    pnpm install
    pnpm dev

若要檢查程式與正式建置：

    pnpm lint
    pnpm build

開啟終端機顯示的本機網址，通常是 http://localhost:3000。

## 頁面

- /：身分選擇首頁
- /elder：長者服務
- /report：需要協助表單
- /emergency：緊急求助示範流程
- /care：關懷者儀表板

示範 API：/api/demo。資料是虛構且暫存在伺服器記憶體；不會真的撥打、通知、分享定位或上傳照片。這不是可處理真實長者資料的正式服務。

登入和服務狀態也都是課堂模擬：`demo@map.test` / `map-demo-123`。不需要任何服務商帳號或 API 金鑰。操作流程請見 [INTEGRATION_SETUP.md](./INTEGRATION_SETUP.md)。

需求依專案根目錄的 BRIEF.md；C 的規格審查結果及功能測試交接資料在 tests/。
