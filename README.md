# 太康年間｜江湖舊夢

一款以太康七年為背景的原創古典武俠 RPG。使用原生 HTML、CSS、JavaScript 製作，不需要安裝套件、建置工具、外部 API 或遊戲引擎。

## 遊玩方式

- 開啟 `index.html`，或部署至 GitHub Pages。
- 方向鍵 / WASD：移動。
- 空白鍵 / Enter：與人物交談、進入出口。
- I：行囊；J：事略。
- 戰鬥中 A：普通攻擊、S：破風劍、H：使用止血草、Q：撤退。
- 右側可匯出 / 載入 JSON 存檔。存檔由玩家自行保存在自己的裝置。

## 第一回：江湖舊夢

在太康城打聽失蹤鏢隊的消息，前往楓林古道尋找受傷鏢師，追查被山賊奪走的古銅匣，最後前往荒山藏劍洞。

## 部署

本專案使用 GitHub Actions 部署 Pages。請至 Repository Settings → Pages，將 Build and deployment 的 Source 設為 GitHub Actions。若要使用 GitHub Pages，倉庫需符合帳號方案的 Pages 可用條件；公開倉庫通常可使用免費 Pages。

## 技術

- 原生 HTML / CSS / JavaScript
- Canvas 2D 像素地圖
- 無第三方程式庫與外部資源
- 不使用 localStorage；存檔採手動匯出 / 匯入
