# 選佛譜・數位探索

蕅益大師《選佛譜》的繁體中文網頁 App，包含擲輪體驗、位次搜尋與門類索引。可安裝到支援的手機或桌面瀏覽器，並在首次載入後離線開啟。

## 本機預覽

需要 Python 3；在專案目錄執行：

```sh
python3 -m http.server 8000
```

再開啟 <http://localhost:8000>。請透過 HTTP 伺服器預覽，不要直接用 `file://` 開啟。

## GitHub Pages 部署

`.github/workflows/pages.yml` 會在推送至 `main` 時部署靜態網站。請在 GitHub 專案設定的 **Settings → Pages → Build and deployment** 選擇 **GitHub Actions**。部署完成後，可從 Pages 設定頁取得網站網址。

## 位次資料

`data.json` 目前收錄 221 個位次，但只有 2 條擲輪對應。索引、搜尋與現有對應可正常使用；未整理的擲輪結果會留在原位並提示，不會假裝已完成完整擲輪流程。原始資料擷取器 `build_data.py` 依賴來源網站 `learn-buddhamap.net`，該站若無法連線，就無法重新擷取完整對應資料。

## 來源

位次資料整理自[選佛譜學習網](https://learn-buddhamap.net/)；原典為蕅益大師《選佛譜》。本工具供閱讀與探索參考，並非修學指引。

