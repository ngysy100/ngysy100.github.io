// 只填 Google OAuth「Web application」Client ID。
// Client ID 是公開識別碼，不是密碼；切勿在這裡放 Client Secret、密碼或 access token。
window.FAMILY_CALENDAR_CONFIG = {
  googleClientId: "365566202956-ed935rd9olj63hs8nosomc8jo6baamii.apps.googleusercontent.com",

  // Google Apps Script 公開唯讀模式（可選）：
  // 部署 apps-script/Code.gs 為網頁應用程式（執行身分：我；存取權：任何人）後，
  // 將產生的 https://script.google.com/macros/s/……/exec URL 填在這裡。
  // 填了之後，訪客唔使 Google 登入就睇到日曆（唯讀）；
  // 要新增／修改／刪除活動，仍然要使用 Google 登入。
  // 注意：任何攞到這個 URL 的人都可以讀取日曆活動，請勿公開分享。
  // 留空字串即停用公開唯讀模式，回復必須登入先睇到。
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbxSnsB5XDfFmH5FR3NC-AevDl2J6FA4kHwJ0mJ_DtC0muZtfQzb2wwyf37iCRyJPJYBzg/exec",

  defaultCalendarName: "家庭活動",
  timeZone: "Asia/Hong_Kong"
};
