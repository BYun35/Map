# UX and UI 測試報告（4）

## 1. 測試資訊

| 項目 | 結果 |
|---|---|
| `BRIEF.md` | 已放寬重複報平安文案限制，但保留不得重複建立紀錄 |
| 測試版本 | 本次本機變更；尚未建立 Git commit |
| 啟動方式 | `cd B/game` → `pnpm dev`／Playwright 自動啟動 |
| 測試網址 | `http://localhost:3000` |
| 測試工具 | Playwright Test 1.52.0 |
| 測試日期 | 2026-12-11（Asia/Taipei） |
| 測試資料 | 專案內建虛構資料；未使用真實個資 |
| 官方電話 | 未點擊或撥打 `tel:110`／`tel:119` |

## 2. 本次處理內容

為解除前一份報告的測試阻塞，本次新增：

- `B/game/playwright.config.ts`：設定 320px、480px、桌面、Chromium、Firefox、Edge、WebKit 測試矩陣。
- `B/game/e2e/ux-ui.spec.ts`：自動驗證角色入口、窄螢幕、200% 等比例、空值錯誤與緊急倒數取消。
- `B/game/package.json`：新增 `test:e2e` 指令與 `@playwright/test`。
- `B/game/eslint.config.mjs`：忽略 Playwright 測試輸出資料夾。
- `B/game/src/app/globals.css`：修正極窄／高倍率下導覽列、示範標籤與長者操作卡片造成的水平溢出。

## 3. 自動化測試結果

執行指令：

```text
pnpm exec playwright test
```

結果：**30 passed，0 failed**。

| 測試環境 | 測試案例數 | 結果 |
|---|---:|---|
| Chromium 320px | 5 | 通過 |
| Chromium 480px | 5 | 通過 |
| Chromium 桌面 1440px | 5 | 通過 |
| Firefox 桌面 1440px | 5 | 通過 |
| Edge 桌面 1440px | 5 | 通過 |
| WebKit 桌面 1440px | 5 | 通過 |

涵蓋案例：

- 首頁顯示長者／關懷者入口。
- 320px 與 480px 顯示長者三個主要操作，且無水平溢出。
- 200% 等比例近似測試（以 160px CSS viewport 模擬 320px 螢幕放大後的有效寬度），無水平溢出。
- 協助表單未選類型時顯示錯誤。
- 緊急求助倒數可取消，且只驗證 `tel:119` 連結，不觸發電話。

## 4. 其他驗證

| 項目 | 結果 |
|---|---|
| `pnpm lint` | 通過，exit code 0 |
| `pnpm build` | 通過，所有既有路由成功產出 |
| 首頁與主要路由 | 通過：`/`、`/elder`、`/report`、`/emergency`、`/care` |
| 200%／窄螢幕水平溢出 | 已修正並通過 |
| 官方電話實際撥打 | 未執行，符合安全要求 |

## 5. 剩餘限制

### Safari 原生瀏覽器：阻塞／未適用

Windows 測試環境沒有 Apple Safari，因此無法執行 Safari 最新兩個版本的原生測試。本次已使用 Playwright WebKit 18.4 作為 Safari 引擎近似驗證，WebKit 的 5 個案例全部通過；這不能宣告等同於原生 Safari 通過。

## 6. 測試總結

| 結果 | 數量 |
|---|---:|
| 通過 | 30 |
| 失敗 | 0 |
| 阻塞 | 1（原生 Safari 測試環境不存在） |
| 不適用 | 0 |
| 未解決 P0/P1 | 0 |

### 最終結論

**部分通過，網站端的本次阻塞已處理完成。** 響應式、200% 等比例、Chromium／Firefox／Edge／WebKit 與主要錯誤流程均通過；唯一剩餘限制是 Windows 無法執行原生 Safari，需 macOS 或實際 iOS Safari 裝置才能完成最後一項跨瀏覽器驗收。

## 7. 變更檔案

- `B/game/package.json`
- `B/game/pnpm-lock.yaml`
- `B/game/playwright.config.ts`
- `B/game/e2e/ux-ui.spec.ts`
- `B/game/eslint.config.mjs`
- `B/game/src/app/globals.css`
- `tests/7 - UX and UI result (4).md`

