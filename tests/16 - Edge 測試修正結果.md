# C 分支 Edge 測試修正結果

測試日期：2026-12-17（Asia/Taipei）  
測試分支：GitHub `C`  
修正提交：`a8d6740 Update Playwright for current Edge`  
測試規格：根目錄 `TESTS.md`

## 問題與修正

原本 Edge 測試使用 Playwright `1.52.0`，但本機 Edge 版本為 `159.0.4402.55`。Edge 本體可以獨立以 headless 模式啟動，但 Playwright 1.52.0 建立測試連線後立即關閉，造成 `Target page, context or browser has been closed`。

本次修正：

- 將 `game/package.json` 的 `@playwright/test` 升級至 `1.66.0`。
- 同步更新 `game/pnpm-lock.yaml`。
- 保留 `playwright.config.ts` 的可攜式 `channel: "msedge"` 設定，沒有寫死本機 Edge 路徑。
- 未修改網站程式碼與既有測試案例。

## 測試環境

| 項目 | 結果 |
|---|---|
| Edge | `159.0.4402.55` |
| Playwright | `1.66.0` |
| Node.js | `v24.24.0` |
| pnpm | `11.25.0` |
| 啟動方式 | `pnpm test:e2e` |
| 測試網站 | `http://localhost:3000` |

## 測試結果

### TC-016-001：Edge 專案完整測試

- 對應 `TESTS.md`：E 類桌面／窄螢幕、主要流程、錯誤流程與緊急求助
- 執行：`pnpm exec playwright test --project=edge-desktop`
- 結果：**通過，5／5**
- 通過案例：
  - 首頁提供兩個角色入口
  - 長者頁窄螢幕顯示三個主要操作且不水平溢出
  - 200% 等比例下主要流程不水平溢出
  - 協助表單空值顯示錯誤
  - 緊急求助可取消倒數且不觸發電話

### TC-016-002：完整瀏覽器矩陣

- 執行：`pnpm test:e2e`
- 結果：**部分通過，26／30**
- Chromium 320、Chromium 480、Chromium desktop：通過
- Edge desktop：通過，5／5
- WebKit desktop：通過
- Firefox desktop：1 項初始載入曾通過，後續 4 項因 Playwright Firefox 執行檔缺少 `firefox.exe` 而阻塞
- Firefox 錯誤屬於測試環境瀏覽器安裝問題，不是網站斷言失敗，也不影響 Edge 修正結果

### TC-016-003：Lint

- 執行：`pnpm lint`
- 結果：**通過**

## 驗收結論

| 項目 | 結果 |
|---|---|
| Edge 啟動問題 | **已解決** |
| Edge 測試 | **通過，5／5** |
| 網站功能錯誤 | 未發現新的 Edge 專屬功能錯誤 |
| 完整瀏覽器矩陣 | **部分通過**；Firefox 執行檔環境仍需補齊 |
| GitHub C 分支提交 | `a8d6740` |

## 未完成事項

補齊 Playwright `1.66.0` 對應的 Firefox 執行檔後，需重新執行 `pnpm test:e2e`，才能完成 Firefox 4 項剩餘測試。這不屬於 Edge 阻塞。

