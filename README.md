# 家庭日曆（GitHub Pages 版）

一個純靜態 web app，可部署到 GitHub Pages，在第 5 代 iPad 的 Safari 開啟。
登入 Google 後，它會動態列出帳戶內的全部日曆，提供月、周、日及未來 90 日列表顯示模式，
可按家人或日曆篩選，並可新增、修改、刪除活動，同步到 Google Calendar。

家人包括爸爸、媽媽、家姐、細佬、細妹。活動描述中的
`參與者：家姐、細佬` 標記會用作家人篩選；沒有標記時：

- 名稱含「嘉諾撒」的日曆預設為家姐
- 名稱含「合一堂」的日曆預設為細佬、細妹
- 名稱含「啟愛」的日曆預設為媽媽
- 其他日曆預設為全家

新增活動時會優先選擇名稱為「家庭活動」的日曆；找不到時會選擇主日曆，
用戶亦可在表單中改選其他日曆。

## 檔案

- `index.html`：頁面結構
- `styles.css`：大字、大按鈕及 iPad 兼容樣式
- `app.js`：Google 登入、日曆讀取、篩選及活動增刪改
- `config.js`：填入 Google OAuth Web Client ID
- `.nojekyll`：讓 GitHub Pages 直接提供靜態檔案

不需要 build step，也不需要 npm。

## 第一步：在 Google Cloud 建立 OAuth Client

1. 前往 [Google Cloud Console](https://console.cloud.google.com/)，建立或選擇一個專案。
2. 在「APIs & Services」→「Library」搜尋並啟用 **Google Calendar API**。
3. 在「APIs & Services」→「OAuth consent screen」完成設定：
   - User type 可選 External。
   - 填寫 app 名稱及支援電郵。
   - 如果 app 仍處於 Testing 狀態，把需要登入的 Google 帳戶加入 Test users。
   - 本 app 只要求以下權限：
     - `https://www.googleapis.com/auth/calendar.calendarlist.readonly`
     - `https://www.googleapis.com/auth/calendar.events`
4. 在「APIs & Services」→「Credentials」選擇
   「Create credentials」→「OAuth client ID」。
5. Application type 選 **Web application**。
6. 在 **Authorized JavaScript origins** 加入 GitHub Pages 的來源，格式必須是：

   ```text
   https://<username>.github.io
   ```

   把 `<username>` 換成你的 GitHub 用戶名。只填來源，不要加 repo 名稱或路徑，
   例如不要填 `https://<username>.github.io/family-calendar/`。
   如要在本機測試，可另外加入你實際使用的本機來源，例如
   `http://localhost:8000`；正式使用時可移除不需要的來源。
7. 建立後複製 **Client ID**。不要複製或公開 Client Secret；本 app 不需要它。

## 第二步：填入 Client ID

開啟 `config.js`，把 placeholder 換成上一步的 Client ID：

```js
window.FAMILY_CALENDAR_CONFIG = {
  googleClientId: "123456789012-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx.apps.googleusercontent.com",
  defaultCalendarName: "家庭活動",
  timeZone: "Asia/Hong_Kong"
};
```

Client ID 是公開識別碼，會出現在瀏覽器程式中；真正保護資料的是
Authorized JavaScript origins、Google 登入及用戶授權。
切勿把 Client Secret、Google 密碼、access token 或 refresh token 放入 repo。

## 第三步：部署到 GitHub Pages

1. 在 GitHub 建立一個 repository，例如 `family-calendar`。
2. 把本資料夾內的檔案上傳到 repo 根目錄，確保 `index.html` 在最外層。
3. 在 repo 的 **Settings** → **Pages**：
   - Source 選 **Deploy from a branch**。
   - Branch 選 `main`，資料夾選 `/ (root)`，然後儲存。
4. 等待 GitHub 完成部署，網址通常是：

   ```text
   https://<username>.github.io/family-calendar/
   ```

5. 用 iPad Safari 開啟該網址，登入 Google 並授權。
6. 如想像 app 一樣開啟，可在 Safari 分享選單選「加入主畫面」。

如果登入時出現 `origin_mismatch` 或類似錯誤，通常是
Authorized JavaScript origins 未填寫、填錯用戶名，或錯誤地加入了路徑。
修正後可能要等幾分鐘才生效。

## 安全及私隱說明

- GitHub Pages 網站本身是公開的，任何人都可以開啟登入頁及查看前端程式碼。
- 公開的是程式，不是你的日曆：訪客登入後只能看到**自己** Google 帳戶的日曆，
  不能因此看到你的日曆。
- 不要在 repo、README、截圖或活動範例中放入個人電郵、日曆 ID、地址、
  兒童全名、密碼、Client Secret 或 token。
- 本 app 只把短期 access token 保存在瀏覽器記憶體，不寫入 localStorage；
  重新整理或登出後需要重新授權。
- 如 repo 是公開的，`config.js` 內的 Client ID 亦會公開；這是 OAuth Web Client
  的正常用法，但必須正確限制 Authorized JavaScript origins。
- 如不再使用，應在 Google Cloud 刪除或停用該 OAuth Client，並在 Google 帳戶的
  第三方存取設定中撤銷授權。

## 功能及限制

- 支援全日及有時間活動、活動分頁讀取、月／周／日／列表檢視；前後按鈕會按模式跳一個月、一星期或一日。
- 重複活動會以每次發生顯示。修改或刪除時可選「只改這一次」或「改整個系列」；
  單次修改會在 Google Calendar 建立該次例外。
- 新增重複活動目前支援「每星期」；其他複雜重複規則可在 Google Calendar 建立，
  本 app 仍會顯示其發生次序。
- 修改重複活動時不可同時搬到另一日曆；普通活動可以搬移。
- 本 app 沒有後台伺服器，不會在關閉頁面後自動同步；開啟或按「重新同步」時才讀取最新資料。
- Google 登入權杖過期後需要重新登入。

## 公開唯讀模式（Google Apps Script，可選）

唔想每次登入先睇到日曆，可啟用公開唯讀模式：

1. 用擁有家庭日曆的 Google 帳戶開啟 [Google Apps Script](https://script.google.com/)，
   建立新專案，將 `apps-script/Code.gs` 全部內容貼入並儲存。
2. 在「專案設定」將時區設為 `Asia/Hong_Kong`。
3. 「部署」→「新增部署作業」→ 類型「網頁應用程式」；
   「執行身分」選「我」，「誰可以存取」選「任何人」，部署並授權讀取日曆。
4. 複製產生的 `https://script.google.com/macros/s/……/exec` URL，
   填入 `config.js` 的 `APPS_SCRIPT_URL`，再重新發布網頁。

啟用後訪客唔使登入就睇到全部日曆（月／周／日／列表、篩選、Day 顯示照常），
但不能新增、修改或刪除；要編輯仍然要使用 Google 登入。
Code.gs 只有讀取功能，沒有任何寫入程式碼。

⚠️ 私隱警告：存取權是「任何人」，任何攞到部署 URL 的人都可以讀取
部署者所有日曆的活動（標題、描述、地點）。請勿公開分享條 URL；
如需停止公開，在 Apps Script「管理部署作業」封存部署即可。
將 `config.js` 的 `APPS_SCRIPT_URL` 改回空字串亦可停用網頁的唯讀載入，
但 Apps Script 部署本身要封存先完全截斷。
