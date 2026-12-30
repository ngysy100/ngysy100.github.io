(function () {
  'use strict';

  var CONFIG = window.FAMILY_CALENDAR_CONFIG || {};
  var CLIENT_ID = String(CONFIG.googleClientId || '').trim();
  var DEFAULT_CALENDAR_NAME = CONFIG.defaultCalendarName || '家庭活動';
  var TIME_ZONE = CONFIG.timeZone || 'Asia/Hong_Kong';
  // Apps Script 公開唯讀模式 URL（config.js 填了先啟用；留空即必須登入）。
  var APPS_SCRIPT_URL = String(CONFIG.APPS_SCRIPT_URL || CONFIG.appsScriptUrl || '').trim();
  var SCOPES = [
    'https://www.googleapis.com/auth/calendar.calendarlist.readonly',
    'https://www.googleapis.com/auth/calendar.events'
  ].join(' ');

  var MEMBERS = [
    { id: 'dad', name: '爸爸' },
    { id: 'mum', name: '媽媽' },
    { id: 'sister', name: '家姐' },
    { id: 'brother', name: '細佬' },
    { id: 'littleSister', name: '細妹' }
  ];
  // 家姐香港嘉諾撒學校 2026-2027 六天循環（Day 1-6），逐格抄自學校校曆表圈數字。
  // 只有表內日期顯示 Day；假期、考試及特殊活動日無圈，不在此表。
  var SCHOOL_CYCLE_DAYS = {
    '2026-09-07': 1, '2026-09-08': 2, '2026-09-09': 3, '2026-09-10': 4,
    '2026-09-11': 5, '2026-09-14': 6, '2026-09-15': 1, '2026-09-16': 2,
    '2026-09-17': 3, '2026-09-18': 4, '2026-09-21': 5, '2026-09-22': 6,
    '2026-09-23': 1, '2026-09-28': 2, '2026-09-29': 3, '2026-09-30': 4,
    '2026-10-02': 5, '2026-10-05': 6, '2026-10-06': 1, '2026-10-07': 2,
    '2026-10-08': 3, '2026-10-09': 4, '2026-10-12': 5, '2026-10-13': 6,
    '2026-10-14': 1, '2026-10-15': 2, '2026-10-16': 3, '2026-10-20': 4,
    '2026-10-21': 5, '2026-10-22': 6, '2026-10-23': 1, '2026-10-26': 2,
    '2026-10-27': 3, '2026-10-28': 4, '2026-10-29': 5, '2026-10-30': 6,
    '2026-11-02': 1, '2026-11-03': 2, '2026-11-04': 3, '2026-11-05': 4,
    '2026-11-06': 5, '2026-11-09': 6, '2026-11-10': 1, '2026-11-11': 2,
    '2026-11-18': 3, '2026-11-19': 4, '2026-11-23': 5, '2026-11-24': 6,
    '2026-11-25': 1, '2026-11-26': 2, '2026-11-27': 3, '2026-11-30': 4,
    '2026-12-01': 5, '2026-12-02': 6, '2026-12-03': 1, '2026-12-04': 2,
    '2026-12-07': 3, '2026-12-08': 4, '2026-12-09': 5, '2026-12-10': 6,
    '2026-12-15': 1, '2026-12-16': 2, '2026-12-17': 3, '2026-12-18': 4,
    '2027-01-04': 5, '2027-01-05': 6, '2027-01-06': 1, '2027-01-07': 2,
    '2027-01-08': 3, '2027-01-11': 4, '2027-01-12': 5, '2027-01-13': 6,
    '2027-01-14': 1, '2027-01-18': 2, '2027-01-19': 3, '2027-01-20': 4,
    '2027-01-21': 5, '2027-01-22': 6, '2027-01-25': 1, '2027-01-26': 2,
    '2027-01-27': 3, '2027-01-28': 4, '2027-01-29': 5, '2027-02-01': 6,
    '2027-02-02': 1, '2027-02-15': 2, '2027-02-16': 3, '2027-02-17': 4,
    '2027-02-18': 5, '2027-02-19': 6, '2027-02-22': 1, '2027-02-23': 2,
    '2027-02-24': 3, '2027-02-25': 4, '2027-02-26': 5, '2027-03-01': 6,
    '2027-03-02': 1, '2027-03-03': 2, '2027-03-17': 3, '2027-03-18': 4,
    '2027-03-19': 5, '2027-03-22': 6, '2027-04-02': 1, '2027-04-06': 2,
    '2027-04-07': 3, '2027-04-08': 4, '2027-04-09': 5, '2027-04-12': 6,
    '2027-04-13': 1, '2027-04-14': 2, '2027-04-15': 3, '2027-04-16': 4,
    '2027-04-19': 5, '2027-04-20': 6, '2027-04-21': 1, '2027-04-22': 2,
    '2027-04-23': 3, '2027-04-26': 4, '2027-04-27': 5, '2027-04-28': 6,
    '2027-04-29': 1, '2027-04-30': 2, '2027-05-03': 3, '2027-05-04': 4,
    '2027-05-05': 5, '2027-05-06': 6, '2027-05-10': 1, '2027-05-11': 2,
    '2027-05-12': 3, '2027-05-14': 4, '2027-05-17': 5, '2027-05-18': 6,
    '2027-05-19': 1, '2027-05-20': 2, '2027-05-24': 3, '2027-05-25': 4,
    '2027-05-26': 5, '2027-05-27': 6, '2027-05-28': 1, '2027-05-31': 2,
    '2027-06-01': 3, '2027-06-02': 4, '2027-06-10': 5, '2027-06-11': 6,
    '2027-06-14': 1, '2027-06-15': 2, '2027-06-16': 3, '2027-06-17': 4,
    '2027-06-18': 5, '2027-06-21': 6, '2027-06-22': 1, '2027-06-23': 2,
    '2027-06-24': 3
  };

  var WEEKDAY_CODES = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  var WEEKDAY_NAMES = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

  var state = {
    tokenClient: null,
    accessToken: '',
    calendars: [],
    events: [],
    visibleCalendarIds: {},
    memberFilter: 'all',
    view: 'month',
    cursor: startOfMonth(new Date()),
    selectedDate: dateKey(new Date()),
    editingEvent: null,
    editingMaster: null,
    initialRecurrenceValue: '',
    loading: false,
    publicRequestSeq: 0
  };

  function $(id) { return document.getElementById(id); }

  var els = {
    setupNotice: $('setupNotice'),
    status: $('status'),
    loginBtn: $('loginBtn'),
    logoutBtn: $('logoutBtn'),
    syncBtn: $('syncBtn'),
    addBtn: $('addBtn'),
    prevBtn: $('prevBtn'),
    nextBtn: $('nextBtn'),
    todayBtn: $('todayBtn'),
    periodTitle: $('periodTitle'),
    monthViewBtn: $('monthViewBtn'),
    weekViewBtn: $('weekViewBtn'),
    dayViewBtn: $('dayViewBtn'),
    listViewBtn: $('listViewBtn'),
    memberFilters: $('memberFilters'),
    calendarFilters: $('calendarFilters'),
    monthSection: $('monthSection'),
    weekSection: $('weekSection'),
    daySection: $('daySection'),
    listSection: $('listSection'),
    monthGrid: $('monthGrid'),
    weekGrid: $('weekGrid'),
    selectedDayTitle: $('selectedDayTitle'),
    dayEvents: $('dayEvents'),
    dayViewTitle: $('dayViewTitle'),
    dayViewEvents: $('dayViewEvents'),
    schoolTimetable: $('schoolTimetable'),
    listTitle: $('listTitle'),
    listEvents: $('listEvents'),
    modal: $('eventModal'),
    modalTitle: $('modalTitle'),
    form: $('eventForm'),
    formError: $('formError'),
    title: $('eventTitle'),
    calendar: $('eventCalendar'),
    participants: $('participantInputs'),
    allMembersBtn: $('allMembersBtn'),
    allDay: $('eventAllDay'),
    startDate: $('eventStartDate'),
    startTime: $('eventStartTime'),
    endDate: $('eventEndDate'),
    endTime: $('eventEndTime'),
    startTimeWrap: $('startTimeWrap'),
    endTimeWrap: $('endTimeWrap'),
    allDayHelp: $('allDayHelp'),
    location: $('eventLocation'),
    description: $('eventDescription'),
    recurrence: $('eventRecurrence'),
    recurrenceWrap: $('recurrenceWrap'),
    editScopeWrap: $('editScopeWrap'),
    deleteBtn: $('deleteBtn'),
    saveBtn: $('saveBtn')
  };

  function pad(number) { return (number < 10 ? '0' : '') + number; }

  function dateKey(date) {
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  }


  function cycleDayForKey(key) {
    return SCHOOL_CYCLE_DAYS[key] || 0;
  }

  function cycleBadgeHtml(key) {
    var cycleDay = cycleDayForKey(key);
    return cycleDay ? '<span class="cycle-badge" title="家姐嘉諾撒學校循環日">Day ' + cycleDay + '</span>' : '';
  }

  function cycleDaySuffix(key) {
    var cycleDay = cycleDayForKey(key);
    return cycleDay ? ' · Day ' + cycleDay + '（家姐）' : '';
  }

  // 家姐 4C 上課時間表（2026-2027），只列科目，不列老師姓名。
  var SCHOOL_TIMETABLE = {
    1: ['英作', '英作', '中作', '中作', '人文', '數學', '普通話'],
    2: ['體育', '宗教', '數學', '英文', '科學', '中默', '中文'],
    3: ['英默', '英文', '中文', '數學', '數學', '人文', '音樂'],
    4: ['數學', '數學', '英文', '體育', '中文', '科學/IT', '科學/IT'],
    5: ['英文*', '英文', '數學', '視覺藝術', '視覺藝術', '中文', '中文'],
    6: ['中文', '中文', '英文', '科學', '音樂', '數學', '宗教']
  };
  var LESSON_TIMES = ['8:15–8:50', '8:50–9:25', '9:40–10:15', '10:15–10:50',
    '10:50–11:25', '11:45–12:20', '12:20–12:55'];
  var LESSON_TIMES_WED = ['8:15–8:50', '8:50–9:25', '9:45–10:20', '10:20–10:55',
    '10:55–11:30', '11:55–12:30', '12:30–1:05'];
  var AFTERNOON_BY_WEEKDAY = {
    1: '1:50–2:20 導修 · 2:20–3:15 閱讀悅趣',
    2: '1:50–2:20 導修 · 2:20–3:15「嘉」理數',
    3: '下午 2:00 放學',
    4: '1:50–2:20 音樂 · 2:20–3:15 成長課',
    5: '1:50–2:20 人文 · 2:20–3:15 課外活動'
  };

  function schoolTimetableHtml(key) {
    var cycleDay = cycleDayForKey(key);
    if (!cycleDay) { return ''; }
    var date = parseDateKey(key);
    var weekday = date.getDay();
    var times = weekday === 3 ? LESSON_TIMES_WED : LESSON_TIMES;
    var subjects = SCHOOL_TIMETABLE[cycleDay];
    var rows = subjects.map(function (subject, index) {
      return '<div class="timetable-row"><span class="timetable-time">' + times[index] +
        '</span><span class="timetable-subject">' + escapeHtml(subject) + '</span></div>';
    }).join('');
    var reminders = [];
    if (subjects.indexOf('體育') !== -1) { reminders.push('今日有體育，記得著運動服'); }
    if (subjects.indexOf('視覺藝術') !== -1) { reminders.push('今日有視覺藝術，記得帶視藝用品'); }
    if (weekday === 3) { reminders.push('星期三下午 2:00 放學'); }
    return '<div class="timetable-card">' +
      '<h4>家姐 Day ' + cycleDay + ' 時間表（4C）</h4>' +
      '<div class="timetable-row timetable-homeroom"><span class="timetable-time">7:55–8:15</span>' +
      '<span class="timetable-subject">班主任課／早讀／早操／升旗禮／早會</span></div>' +
      rows +
      '<div class="timetable-afternoon">下午：' +
      escapeHtml(AFTERNOON_BY_WEEKDAY[weekday] || '') + '</div>' +
      (reminders.length ? '<div class="timetable-reminder">執書包提示：' +
        escapeHtml(reminders.join('；')) + '</div>' : '') +
      '</div>';
  }

  function parseDateKey(key) {
    var parts = String(key).split('-');
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  }

  function addDays(date, days) {
    var copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    copy.setDate(copy.getDate() + days);
    return copy;
  }

  function startOfMonth(date) {
    return new Date(date.getFullYear(), date.getMonth(), 1);
  }

  function addMonths(date, months) {
    return new Date(date.getFullYear(), date.getMonth() + months, 1);
  }

  function addMonthsToDate(date, months) {
    var targetMonth = new Date(date.getFullYear(), date.getMonth() + months, 1);
    var lastDay = new Date(targetMonth.getFullYear(), targetMonth.getMonth() + 1, 0).getDate();
    return new Date(targetMonth.getFullYear(), targetMonth.getMonth(),
      Math.min(date.getDate(), lastDay));
  }

  function startOfWeek(date) {
    // 星期一為一星期之首：getDay() 星期日=0、星期一=1……星期六=6，
    // 換算成距離本週星期一的日數（星期一=0……星期日=6）。
    return addDays(date, -((date.getDay() + 6) % 7));
  }

  function formatDate(date) {
    return date.getFullYear() + '年' + (date.getMonth() + 1) + '月' + date.getDate() + '日（' +
      WEEKDAY_NAMES[date.getDay()] + '）';
  }

  function formatDateWithWeekday(date) {
    return date.getFullYear() + '年' + (date.getMonth() + 1) + '月' + date.getDate() + '日' +
      WEEKDAY_NAMES[date.getDay()];
  }

  function formatShortDate(date) {
    return (date.getMonth() + 1) + '月' + date.getDate() + '日';
  }

  function formatWeekTitle(start, end) {
    if (start.getFullYear() !== end.getFullYear()) {
      return start.getFullYear() + '年' + formatShortDate(start) + '–' +
        end.getFullYear() + '年' + formatShortDate(end);
    }
    return start.getFullYear() + '年' + formatShortDate(start) + '–' + formatShortDate(end);
  }

  function formatTime(date) {
    return pad(date.getHours()) + ':' + pad(date.getMinutes());
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function memberByName(name) {
    var i;
    for (i = 0; i < MEMBERS.length; i += 1) {
      if (MEMBERS[i].name === name) { return MEMBERS[i]; }
    }
    return null;
  }

  function defaultParticipants(calendarName) {
    var name = String(calendarName || '');
    if (name.indexOf('嘉諾撒') !== -1) { return ['sister']; }
    if (name.indexOf('合一堂') !== -1) { return ['brother', 'littleSister']; }
    if (name.indexOf('啟愛') !== -1) { return ['mum']; }
    return MEMBERS.map(function (member) { return member.id; });
  }

  function parseParticipants(event) {
    var description = String(event.description || '');
    var match = description.match(/(?:^|\n)\s*參與者\s*[:：]\s*([^\n]+)/);
    if (!match) { return defaultParticipants(event._calendarName); }
    var names = match[1].split(/[、,，/]/);
    var ids = [];
    names.forEach(function (rawName) {
      var member = memberByName(rawName.trim());
      if (member && ids.indexOf(member.id) === -1) { ids.push(member.id); }
    });
    return ids.length ? ids : defaultParticipants(event._calendarName);
  }

  function participantNames(ids) {
    return MEMBERS.filter(function (member) {
      return ids.indexOf(member.id) !== -1;
    }).map(function (member) { return member.name; });
  }

  function stripParticipantMarker(description) {
    return String(description || '')
      .replace(/(?:^|\n)\s*參與者\s*[:：]\s*[^\n]*/g, '')
      .replace(/^\s+|\s+$/g, '');
  }

  function descriptionWithParticipants(description, ids) {
    var clean = stripParticipantMarker(description);
    var marker = '參與者：' + participantNames(ids).join('、');
    return clean ? clean + '\n' + marker : marker;
  }

  function isAllDay(event) {
    return !!(event.start && event.start.date);
  }

  function eventStart(event) {
    if (isAllDay(event)) { return parseDateKey(event.start.date); }
    return new Date(event.start.dateTime);
  }

  function eventEnd(event) {
    if (isAllDay(event)) { return parseDateKey(event.end.date); } // Google 全日活動結束日不包含在內
    return new Date(event.end.dateTime);
  }

  function eventOccursOn(event, key) {
    var dayStart = parseDateKey(key);
    var dayEnd = addDays(dayStart, 1);
    return eventStart(event) < dayEnd && eventEnd(event) > dayStart;
  }

  function eventTimeText(event) {
    var start = eventStart(event);
    var end = eventEnd(event);
    if (isAllDay(event)) {
      var lastDay = addDays(end, -1);
      if (dateKey(start) === dateKey(lastDay)) { return formatDate(start) + ' · 全日'; }
      return formatDate(start) + ' 至 ' + formatDate(lastDay) + ' · 全日';
    }
    if (dateKey(start) === dateKey(end)) {
      return formatDate(start) + ' · ' + formatTime(start) + '–' + formatTime(end);
    }
    return formatDate(start) + ' ' + formatTime(start) + ' 至 ' +
      formatDate(end) + ' ' + formatTime(end);
  }

  function compareEvents(a, b) {
    var diff = eventStart(a).getTime() - eventStart(b).getTime();
    if (diff !== 0) { return diff; }
    return String(a.summary || '').localeCompare(String(b.summary || ''), 'zh-Hant-HK');
  }

  function compareDayEvents(a, b) {
    if (isAllDay(a) && !isAllDay(b)) { return -1; }
    if (!isAllDay(a) && isAllDay(b)) { return 1; }
    return compareEvents(a, b);
  }

  function eventsOn(key, events) {
    return events.filter(function (event) {
      return eventOccursOn(event, key);
    }).sort(compareDayEvents);
  }

  function compactEventTimeText(event, key) {
    var start = eventStart(event);
    var end = eventEnd(event);
    if (isAllDay(event)) { return '全日'; }
    if (dateKey(start) === key && dateKey(end) === key) {
      return formatTime(start) + '–' + formatTime(end);
    }
    if (dateKey(start) === key) { return formatTime(start) + ' 開始'; }
    if (dateKey(end) === key) { return '至 ' + formatTime(end); }
    return '全日進行';
  }

  function setStatus(message, isError) {
    if (!message) {
      els.status.className = 'notice hidden';
      els.status.textContent = '';
      return;
    }
    els.status.className = 'notice' + (isError ? ' error-notice' : '');
    els.status.textContent = message;
  }

  function isConfigured() {
    return CLIENT_ID && CLIENT_ID.indexOf('PASTE_') !== 0 &&
      CLIENT_ID.indexOf('.apps.googleusercontent.com') !== -1;
  }

  function hasPublicReadOnly() {
    return !!APPS_SCRIPT_URL;
  }

  // 公開唯讀模式：已設定 Apps Script URL 而又未登入。
  // 唯讀時可瀏覽及篩選，但新增／編輯／刪除要先 Google 登入。
  function isReadOnly() {
    return hasPublicReadOnly() && !state.accessToken;
  }

  function updateAuthButtons() {
    var loggedIn = !!state.accessToken;
    els.loginBtn.classList.toggle('hidden', loggedIn);
    els.logoutBtn.classList.toggle('hidden', !loggedIn);
    els.syncBtn.disabled = (!loggedIn && !hasPublicReadOnly()) || state.loading;
    els.addBtn.disabled = !loggedIn || state.loading || !state.calendars.length;
    els.addBtn.title = isReadOnly() ? '公開唯讀模式：要新增活動請先使用 Google 登入' : '';
    els.loginBtn.disabled = !isConfigured();
  }

  function waitForGoogleIdentity(callback, attempts) {
    if (window.google && window.google.accounts && window.google.accounts.oauth2) {
      callback();
      return;
    }
    if (attempts > 80) {
      setStatus('未能載入 Google 登入元件，請檢查網絡後重新整理頁面。', true);
      return;
    }
    window.setTimeout(function () {
      waitForGoogleIdentity(callback, attempts + 1);
    }, 150);
  }

  function initTokenClient() {
    if (!isConfigured() || state.tokenClient) { return; }
    waitForGoogleIdentity(function () {
      state.tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPES,
        callback: function (response) {
          if (response && response.access_token) {
            state.accessToken = response.access_token;
            updateAuthButtons();
            setStatus('已登入，正在讀取全部日曆…');
            loadCalendarsAndEvents();
          } else {
            setStatus('Google 登入未完成，請再試一次。', true);
          }
        },
        error_callback: function () {
          setStatus('Google 登入視窗已取消或未能開啟。請確認瀏覽器沒有封鎖彈出視窗。', true);
        }
      });
    }, 0);
  }

  function login() {
    if (!isConfigured()) {
      setStatus('尚未填寫 Google Client ID，請先按照 README 完成設定。', true);
      return;
    }
    initTokenClient();
    waitForGoogleIdentity(function () {
      if (state.tokenClient) {
        state.tokenClient.requestAccessToken({ prompt: '' });
      }
    }, 0);
  }

  function logout() {
    var token = state.accessToken;
    state.accessToken = '';
    if (token && window.google && window.google.accounts && window.google.accounts.oauth2) {
      window.google.accounts.oauth2.revoke(token, function () {});
    }
    if (hasPublicReadOnly()) {
      // 登出後回復公開唯讀模式，繼續顯示日曆。
      setStatus('已登出，回復公開唯讀模式。');
      loadPublicCalendarsAndEvents();
      return;
    }
    state.calendars = [];
    state.events = [];
    state.visibleCalendarIds = {};
    renderAll();
    updateAuthButtons();
    setStatus('已登出，這部裝置不再保留登入權杖。');
  }

  function apiFetch(path, options) {
    options = options || {};
    var headers = {
      Authorization: 'Bearer ' + state.accessToken
    };
    if (options.body) { headers['Content-Type'] = 'application/json'; }

    return fetch('https://www.googleapis.com/calendar/v3' + path, {
      method: options.method || 'GET',
      headers: headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    }).then(function (response) {
      if (response.status === 204) { return {}; }
      return response.text().then(function (text) {
        var data = {};
        if (text) {
          try { data = JSON.parse(text); } catch (ignore) { data = {}; }
        }
        if (!response.ok) {
          var message = data && data.error && data.error.message ?
            data.error.message : ('Google API 錯誤（' + response.status + '）');
          var error = new Error(message);
          error.status = response.status;
          throw error;
        }
        return data;
      });
    }).catch(function (error) {
      if (error && error.status === 401) {
        state.accessToken = '';
        updateAuthButtons();
        setStatus('Google 登入已過期，請重新登入。', true);
      }
      throw error;
    });
  }

  function queryString(params) {
    var parts = [];
    Object.keys(params).forEach(function (key) {
      if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
        parts.push(encodeURIComponent(key) + '=' + encodeURIComponent(params[key]));
      }
    });
    return parts.length ? '?' + parts.join('&') : '';
  }

  function listAllPages(path, params) {
    var items = [];
    function fetchPage(pageToken) {
      var pageParams = {};
      Object.keys(params).forEach(function (key) { pageParams[key] = params[key]; });
      if (pageToken) { pageParams.pageToken = pageToken; }
      return apiFetch(path + queryString(pageParams)).then(function (data) {
        items = items.concat(data.items || []);
        if (data.nextPageToken) { return fetchPage(data.nextPageToken); }
        return items;
      });
    }
    return fetchPage('');
  }

  function currentRange() {
    var selected = parseDateKey(state.selectedDate);
    if (state.view === 'list') {
      return { start: selected, end: addDays(selected, 90) };
    }
    if (state.view === 'week') {
      var weekStart = startOfWeek(selected);
      return { start: weekStart, end: addDays(weekStart, 7) };
    }
    if (state.view === 'day') {
      return { start: selected, end: addDays(selected, 1) };
    }
    var first = startOfMonth(state.cursor);
    var gridStart = startOfWeek(first);
    return { start: gridStart, end: addDays(gridStart, 42) };
  }

  function loadCalendarsAndEvents() {
    if (!state.accessToken || state.loading) { return Promise.resolve(); }
    state.loading = true;
    updateAuthButtons();
    setStatus('正在同步 Google 日曆…');

    return listAllPages('/users/me/calendarList', { maxResults: 250 })
      .then(function (calendars) {
        state.calendars = calendars.filter(function (calendar) {
          return calendar.accessRole !== 'freeBusyReader';
        });
        state.calendars.forEach(function (calendar) {
          if (state.visibleCalendarIds[calendar.id] === undefined) {
            state.visibleCalendarIds[calendar.id] = calendar.selected !== false;
          }
        });
        renderCalendarFilters();
        return loadEvents();
      })
      .then(function () {
        setStatus('同步完成：已讀取 ' + state.calendars.length + ' 個日曆、' +
          state.events.length + ' 項活動。');
      })
      .catch(function (error) {
        if (!error || error.status !== 401) {
          setStatus('同步失敗：' + (error && error.message ? error.message : '請稍後再試。'), true);
        }
      })
      .then(function () {
        state.loading = false;
        updateAuthButtons();
        renderAll();
      });
  }

  function loadEvents() {
    var range = currentRange();
    var requests = state.calendars.map(function (calendar) {
      var path = '/calendars/' + encodeURIComponent(calendar.id) + '/events';
      return listAllPages(path, {
        timeMin: range.start.toISOString(),
        timeMax: range.end.toISOString(),
        singleEvents: 'true',
        orderBy: 'startTime',
        maxResults: 2500,
        timeZone: TIME_ZONE
      }).then(function (events) {
        return events.map(function (event) {
          event._calendarId = calendar.id;
          event._calendarName = calendar.summary || '未命名日曆';
          event._calendarColor = calendar.backgroundColor || '#176b5d';
          event._participants = parseParticipants(event);
          return event;
        });
      }).catch(function () {
        // 個別日曆讀取失敗時不阻礙其他日曆顯示。
        return [];
      });
    });

    return Promise.all(requests).then(function (groups) {
      var all = [];
      groups.forEach(function (group) { all = all.concat(group); });
      all.sort(compareEvents);
      state.events = all;
    });
  }

  // ---- 公開唯讀模式（Apps Script fetch + JSONP 後備）----
  // 載入次序：fetch 直接讀 JSON → JSONP <script> → fetch 再試一次。
  // 用戶手機 Chrome 曾 JSONP 載入失敗（其他瀏覽器正常），fetch 先行可避開；
  // 第5代 iPad Safari 如 fetch 有問題，仍有 JSONP 後備。
  // 每步加隨機 cache-bust 參數，避免 Chrome 快取舊回應；
  // Apps Script 冷啟動較慢，失敗會自動下一步／重試，唔使用戶手動重新同步。
  function buildPublicUrl(range, callbackName) {
    var separator = APPS_SCRIPT_URL.indexOf('?') === -1 ? '?' : '&';
    var url = APPS_SCRIPT_URL + separator +
      'start=' + encodeURIComponent(dateKey(range.start)) +
      '&end=' + encodeURIComponent(dateKey(range.end)) +
      '&_=' + Date.now() + Math.floor(Math.random() * 1000000);
    if (callbackName) {
      url += '&callback=' + encodeURIComponent(callbackName);
    }
    return url;
  }

  function isValidPublicData(data) {
    return !!data && !data.error &&
      Object.prototype.toString.call(data.calendars) === '[object Array]' &&
      Object.prototype.toString.call(data.events) === '[object Array]';
  }

  function loadPublicFetch(range, callback) {
    if (!window.fetch) {
      callback(new Error('此瀏覽器不支援 fetch'));
      return;
    }
    var finished = false;
    var timer = window.setTimeout(function () {
      if (finished) { return; }
      finished = true;
      callback(new Error('fetch 載入逾時'));
    }, 20000);
    function finish(error, data) {
      if (finished) { return; }
      finished = true;
      window.clearTimeout(timer);
      callback(error, data);
    }
    try {
      window.fetch(buildPublicUrl(range, ''), {
        method: 'GET',
        mode: 'cors',
        credentials: 'omit',
        redirect: 'follow'
      }).then(function (response) {
        if (!response.ok) {
          throw new Error('fetch 回應 ' + response.status);
        }
        return response.text();
      }).then(function (text) {
        var data;
        try {
          data = JSON.parse(text);
        } catch (parseError) {
          throw new Error('fetch 回應不是 JSON');
        }
        if (!isValidPublicData(data)) {
          throw new Error('fetch 資料格式不正確' +
            (data && data.error ? '：' + data.error : ''));
        }
        finish(null, data);
      }).catch(function (error) {
        finish(error instanceof Error ? error : new Error(String(error)));
      });
    } catch (syncError) {
      finish(syncError instanceof Error ? syncError : new Error(String(syncError)));
    }
  }

  function loadPublicJsonp(range, callback) {
    var callbackName = '__familyCalendarJsonp' +
      Math.floor(Math.random() * 1000000000) + '_' + Date.now();
    var script = document.createElement('script');
    var finished = false;

    function cleanup() {
      if (script.parentNode) { script.parentNode.removeChild(script); }
      try { delete window[callbackName]; } catch (ignore) { window[callbackName] = undefined; }
    }
    function finish(error, data) {
      if (finished) { return; }
      finished = true;
      window.clearTimeout(timer);
      cleanup();
      callback(error, data);
    }

    var timer = window.setTimeout(function () {
      finish(new Error('JSONP 載入逾時'));
    }, 25000);

    window[callbackName] = function (data) {
      if (!isValidPublicData(data)) {
        finish(new Error('JSONP 資料格式不正確' +
          (data && data.error ? '：' + data.error : '')));
        return;
      }
      finish(null, data);
    };
    script.onerror = function () {
      finish(new Error('JSONP 載入錯誤'));
    };
    script.src = buildPublicUrl(range, callbackName);
    document.getElementsByTagName('head')[0].appendChild(script);
  }

  // 多重後備載入：fetch → JSONP → fetch 重試。
  // 只接受最新一次請求的回應，舊請求遲到就忽略。
  function loadPublicData(range, onRetry, callback) {
    var seq = ++state.publicRequestSeq;
    var attempts = [
      { name: 'fetch', run: loadPublicFetch },
      { name: 'JSONP', run: loadPublicJsonp },
      { name: 'fetch 重試', run: loadPublicFetch }
    ];
    var failures = [];

    function attempt(index) {
      if (seq !== state.publicRequestSeq) { return; }
      if (index >= attempts.length) {
        callback(new Error('未能載入公開唯讀資料，請稍後按「重新同步」再試。' +
          '（診斷：' + failures.join('；') + '）'));
        return;
      }
      if (index > 0 && onRetry) {
        onRetry(attempts[index].name);
      }
      attempts[index].run(range, function (error, data) {
        if (seq !== state.publicRequestSeq) { return; }
        if (!error && isValidPublicData(data)) {
          callback(null, data);
          return;
        }
        failures.push(attempts[index].name + '：' +
          String(error && error.message ? error.message : '失敗').slice(0, 80));
        attempt(index + 1);
      });
    }
    attempt(0);
  }

  // 將 Apps Script 格式轉成現有 render 邏輯用的 Google Calendar API 形狀。
  function normalizePublicData(data) {
    var calendars = (data.calendars || []).map(function (calendar) {
      return {
        id: calendar.id,
        summary: calendar.name || '未命名日曆',
        backgroundColor: calendar.color || '#176b5d',
        selected: true
      };
    });
    var calendarById = {};
    calendars.forEach(function (calendar) { calendarById[calendar.id] = calendar; });

    var events = (data.events || []).map(function (item, index) {
      var calendar = calendarById[item.calendarId] || {};
      var event = {
        // 重複活動每次發生的 id 可能相同，加開始時間同序號確保唯一。
        id: String(item.id || 'public-event') + '|' + item.start + '|' + index,
        summary: item.summary || '',
        description: item.description || '',
        location: item.location || '',
        start: item.allDay ? { date: item.start } : { dateTime: item.start },
        end: item.allDay ? { date: item.end } : { dateTime: item.end },
        _calendarId: item.calendarId,
        _calendarName: calendar.summary || '未命名日曆',
        _calendarColor: item.color || calendar.backgroundColor || '#176b5d',
        _readOnly: true,
        _recurring: !!item.recurring
      };
      event._participants = parseParticipants(event);
      return event;
    });
    events.sort(compareEvents);
    return { calendars: calendars, events: events };
  }

  function loadPublicCalendarsAndEvents() {
    if (!hasPublicReadOnly() || state.accessToken) { return; }
    state.loading = true;
    updateAuthButtons();
    setStatus('公開唯讀模式：正在載入日曆…');
    els.status.className += ' readonly-notice';
    loadPublicData(currentRange(), function () {
      setStatus('公開唯讀模式：載入較慢，正在自動再試…');
      els.status.className += ' readonly-notice';
    }, function (error, data) {
      state.loading = false;
      if (error || !data || data.error) {
        setStatus('公開唯讀模式載入失敗：' +
          (error ? error.message : (data && data.error) || '請稍後再試。'), true);
        updateAuthButtons();
        renderAll();
        return;
      }
      var normalized = normalizePublicData(data);
      state.calendars = normalized.calendars;
      state.events = normalized.events;
      state.calendars.forEach(function (calendar) {
        if (state.visibleCalendarIds[calendar.id] === undefined) {
          state.visibleCalendarIds[calendar.id] = true;
        }
      });
      setStatus('公開唯讀模式：已讀取 ' + state.calendars.length + ' 個日曆、' +
        state.events.length + ' 項活動。唔使登入就睇到；要新增或修改活動，請先使用 Google 登入。');
      els.status.className += ' readonly-notice';
      renderAll();
    });
  }

  function filteredEvents() {
    return state.events.filter(function (event) {
      if (!state.visibleCalendarIds[event._calendarId]) { return false; }
      if (state.memberFilter === 'all') { return true; }
      if (state.memberFilter === 'family') {
        return event._participants.length >= MEMBERS.length;
      }
      return event._participants.indexOf(state.memberFilter) !== -1;
    });
  }

  function renderMemberFilters() {
    var options = [{ id: 'all', name: '全部' }].concat(MEMBERS)
      .concat([{ id: 'family', name: '全家一齊' }]);
    els.memberFilters.innerHTML = options.map(function (option) {
      return '<button type="button" class="chip' +
        (state.memberFilter === option.id ? ' active' : '') +
        '" data-member="' + escapeHtml(option.id) + '">' +
        escapeHtml(option.name) + '</button>';
    }).join('');

    Array.prototype.forEach.call(els.memberFilters.querySelectorAll('[data-member]'), function (button) {
      button.addEventListener('click', function () {
        state.memberFilter = button.getAttribute('data-member');
        renderAll();
      });
    });
  }

  function renderCalendarFilters() {
    if (!state.calendars.length) {
      els.calendarFilters.innerHTML = '<p class="muted">' +
        (hasPublicReadOnly() ? '正在載入公開唯讀日曆…' :
          '登入後會自動列出你帳戶內的全部日曆。') + '</p>';
      return;
    }
    els.calendarFilters.innerHTML = state.calendars.map(function (calendar) {
      var checked = state.visibleCalendarIds[calendar.id] ? ' checked' : '';
      return '<label class="calendar-filter">' +
        '<input type="checkbox" data-calendar="' + escapeHtml(calendar.id) + '"' + checked + '>' +
        '<span class="color-dot" style="background:' +
          escapeHtml(calendar.backgroundColor || '#176b5d') + '"></span>' +
        '<span>' + escapeHtml(calendar.summary || '未命名日曆') + '</span></label>';
    }).join('');

    Array.prototype.forEach.call(els.calendarFilters.querySelectorAll('[data-calendar]'), function (input) {
      input.addEventListener('change', function () {
        state.visibleCalendarIds[input.getAttribute('data-calendar')] = input.checked;
        renderAll();
      });
    });
  }

  function eventCardHtml(event) {
    var names = participantNames(event._participants).join('、');
    return '<button type="button" class="event-card" data-event-id="' + escapeHtml(event.id) +
      '" data-calendar-id="' + escapeHtml(event._calendarId) +
      '" style="border-left-color:' + escapeHtml(event._calendarColor) + '">' +
      '<strong>' + escapeHtml(event.summary || '（無標題）') + '</strong>' +
      '<div class="event-meta">' + escapeHtml(eventTimeText(event)) +
        cycleDaySuffix(dateKey(eventStart(event))) + '</div>' +
      '<div class="event-meta">' + escapeHtml(event._calendarName) +
        (event.location ? ' · ' + escapeHtml(event.location) : '') + '</div>' +
      '<div class="participants">參與者：' + escapeHtml(names || '未指定') + '</div>' +
      '</button>';
  }

  function bindEventCards(container) {
    Array.prototype.forEach.call(container.querySelectorAll('[data-event-id]'), function (card) {
      card.addEventListener('click', function () {
        if (isReadOnly()) {
          setStatus('公開唯讀模式：活動只供查看。要修改或刪除，請先使用 Google 登入。');
          return;
        }
        var event = findEvent(card.getAttribute('data-calendar-id'), card.getAttribute('data-event-id'));
        if (event) { openEdit(event); }
      });
    });
  }

  function findEvent(calendarId, eventId) {
    var found = null;
    state.events.forEach(function (event) {
      if (event._calendarId === calendarId && event.id === eventId) { found = event; }
    });
    return found;
  }

  function weekEventHtml(event, key) {
    var names = participantNames(event._participants).join('、');
    return '<button type="button" class="week-event" data-event-id="' + escapeHtml(event.id) +
      '" data-calendar-id="' + escapeHtml(event._calendarId) +
      '" style="border-left-color:' + escapeHtml(event._calendarColor) + '">' +
      '<span class="week-event-time">' + escapeHtml(compactEventTimeText(event, key)) + '</span>' +
      '<strong>' + escapeHtml(event.summary || '（無標題）') + '</strong>' +
      '<span class="week-event-meta">' + escapeHtml(names || '未指定參與者') + ' · ' +
        escapeHtml(event._calendarName) + '</span>' +
      (event.location ? '<span class="week-event-meta">' + escapeHtml(event.location) + '</span>' : '') +
      '</button>';
  }

  function renderWeek() {
    var selected = parseDateKey(state.selectedDate);
    var weekStart = startOfWeek(selected);
    var weekEnd = addDays(weekStart, 6);
    var events = filteredEvents();
    var todayKey = dateKey(new Date());
    var html = '';
    var i;

    els.periodTitle.textContent = formatWeekTitle(weekStart, weekEnd);

    for (i = 0; i < 7; i += 1) {
      var day = addDays(weekStart, i);
      var key = dateKey(day);
      var dayEvents = eventsOn(key, events);
      var classes = 'week-day';
      if (day.getDay() === 0) { classes += ' sunday'; }
      if (key === todayKey) { classes += ' today'; }
      if (key === state.selectedDate) { classes += ' selected'; }

      html += '<div class="' + classes + '">' +
        '<button type="button" class="week-day-head" data-week-date="' + key +
        '" aria-label="選定' + escapeHtml(formatDateWithWeekday(day)) + '">' +
        '<span class="weekday-name">' + WEEKDAY_NAMES[day.getDay()] + '</span>' +
        '<span class="week-date">' + (day.getMonth() + 1) + '月' + day.getDate() + '日</span>' +
        cycleBadgeHtml(key) +
        '</button>';
      if (dayEvents.length) {
        html += dayEvents.map(function (event) { return weekEventHtml(event, key); }).join('');
      } else {
        html += '<div class="week-empty">冇活動</div>';
      }
      html += '</div>';
    }
    els.weekGrid.innerHTML = html;

    Array.prototype.forEach.call(els.weekGrid.querySelectorAll('[data-week-date]'), function (button) {
      button.addEventListener('click', function () {
        state.selectedDate = button.getAttribute('data-week-date');
        state.cursor = startOfMonth(parseDateKey(state.selectedDate));
        renderAll();
      });
    });
    bindEventCards(els.weekGrid);
  }

  function renderDay() {
    var selected = parseDateKey(state.selectedDate);
    var dayEvents = eventsOn(state.selectedDate, filteredEvents());
    els.periodTitle.textContent = formatDateWithWeekday(selected);
    els.dayViewTitle.textContent = formatDate(selected) + '的活動' + cycleDaySuffix(state.selectedDate);
    els.dayViewTitle.className = 'selected-title day-view-title' +
      (selected.getDay() === 0 ? ' sunday' : '');
    els.schoolTimetable.innerHTML = schoolTimetableHtml(state.selectedDate);
    els.dayViewEvents.innerHTML = dayEvents.length ?
      dayEvents.map(eventCardHtml).join('') :
      '<div class="empty">這一日冇活動，或者冇符合目前篩選的活動。</div>';
    bindEventCards(els.dayViewEvents);
  }

  function renderMonth() {
    var year = state.cursor.getFullYear();
    var month = state.cursor.getMonth();
    els.periodTitle.textContent = year + '年' + (month + 1) + '月';

    var first = startOfMonth(state.cursor);
    var gridStart = startOfWeek(first);
    var events = filteredEvents();
    var todayKey = dateKey(new Date());
    var html = '';

    for (var i = 0; i < 42; i += 1) {
      var day = addDays(gridStart, i);
      var key = dateKey(day);
      var dayEvents = eventsOn(key, events);
      var classes = 'day-cell';
      if (day.getDay() === 0) { classes += ' sunday'; }
      if (day.getMonth() !== month) { classes += ' other-month'; }
      if (key === todayKey) { classes += ' today'; }
      if (key === state.selectedDate) { classes += ' selected'; }

      html += '<button type="button" class="' + classes + '" data-date="' + key + '">' +
        '<span class="day-head"><span class="day-number">' + day.getDate() + '</span>' +
        cycleBadgeHtml(key) + '</span>';
      dayEvents.slice(0, 3).forEach(function (event) {
        html += '<span class="mini-event" style="background:' +
          escapeHtml(event._calendarColor) + '">' +
          escapeHtml(event.summary || '（無標題）') + '</span>';
      });
      if (dayEvents.length > 3) {
        html += '<span class="more-events">另有 ' + (dayEvents.length - 3) + ' 項</span>';
      }
      html += '</button>';
    }
    els.monthGrid.innerHTML = html;

    Array.prototype.forEach.call(els.monthGrid.querySelectorAll('[data-date]'), function (cell) {
      cell.addEventListener('click', function () {
        state.selectedDate = cell.getAttribute('data-date');
        renderAll();
      });
    });

    els.selectedDayTitle.textContent = formatDate(parseDateKey(state.selectedDate)) +
      cycleDaySuffix(state.selectedDate);
    els.selectedDayTitle.className = 'selected-title' +
      (parseDateKey(state.selectedDate).getDay() === 0 ? ' sunday' : '');
    var selectedEvents = eventsOn(state.selectedDate, events);
    els.dayEvents.innerHTML = selectedEvents.length ?
      selectedEvents.map(eventCardHtml).join('') :
      '<div class="empty">這一日沒有符合篩選的活動。</div>';
    bindEventCards(els.dayEvents);
  }

  function renderList() {
    var start = parseDateKey(state.selectedDate);
    var end = addDays(start, 89);
    var events = filteredEvents();
    els.periodTitle.textContent = formatWeekTitle(start, end);
    els.listTitle.textContent = formatDate(start) + '起未來 90 日的活動';
    els.listEvents.innerHTML = events.length ?
      events.map(eventCardHtml).join('') :
      '<div class="empty">這 90 日沒有符合篩選的活動。</div>';
    bindEventCards(els.listEvents);
  }

  function updateViewControls() {
    var labels = {
      month: { prev: '‹ 上月', next: '下月 ›', prevLabel: '上一個月', nextLabel: '下一個月' },
      week: { prev: '‹ 上周', next: '下周 ›', prevLabel: '上一星期', nextLabel: '下一星期' },
      day: { prev: '‹ 前一日', next: '後一日 ›', prevLabel: '前一日', nextLabel: '後一日' },
      list: { prev: '‹ 前一日', next: '後一日 ›', prevLabel: '列表開始日期前一日', nextLabel: '列表開始日期後一日' }
    };
    var label = labels[state.view] || labels.month;

    els.monthSection.classList.toggle('hidden', state.view !== 'month');
    els.weekSection.classList.toggle('hidden', state.view !== 'week');
    els.daySection.classList.toggle('hidden', state.view !== 'day');
    els.listSection.classList.toggle('hidden', state.view !== 'list');

    els.monthViewBtn.classList.toggle('active', state.view === 'month');
    els.weekViewBtn.classList.toggle('active', state.view === 'week');
    els.dayViewBtn.classList.toggle('active', state.view === 'day');
    els.listViewBtn.classList.toggle('active', state.view === 'list');
    els.monthViewBtn.setAttribute('aria-pressed', state.view === 'month' ? 'true' : 'false');
    els.weekViewBtn.setAttribute('aria-pressed', state.view === 'week' ? 'true' : 'false');
    els.dayViewBtn.setAttribute('aria-pressed', state.view === 'day' ? 'true' : 'false');
    els.listViewBtn.setAttribute('aria-pressed', state.view === 'list' ? 'true' : 'false');

    els.prevBtn.disabled = false;
    els.nextBtn.disabled = false;
    els.prevBtn.textContent = label.prev;
    els.nextBtn.textContent = label.next;
    els.prevBtn.setAttribute('aria-label', label.prevLabel);
    els.nextBtn.setAttribute('aria-label', label.nextLabel);
  }

  function renderAll() {
    renderMemberFilters();
    renderCalendarFilters();
    updateViewControls();
    if (state.view === 'week') { renderWeek(); }
    else if (state.view === 'day') { renderDay(); }
    else if (state.view === 'list') { renderList(); }
    else { renderMonth(); }
    updateAuthButtons();
  }

  function reloadAfterNavigation() {
    renderAll();
    if (!state.accessToken && hasPublicReadOnly()) {
      loadPublicCalendarsAndEvents();
      return;
    }
    if (state.accessToken) {
      state.loading = true;
      updateAuthButtons();
      loadEvents().then(function () {
        state.loading = false;
        renderAll();
      }).catch(function (error) {
        state.loading = false;
        renderAll();
        if (!error || error.status !== 401) {
          setStatus('讀取活動失敗：' + (error && error.message ? error.message : '請稍後再試。'), true);
        }
      });
    }
  }

  function buildParticipantInputs() {
    els.participants.innerHTML = MEMBERS.map(function (member) {
      return '<label class="participant-option">' +
        '<input type="checkbox" value="' + member.id + '"> ' +
        escapeHtml(member.name) + '</label>';
    }).join('');
  }

  function selectedParticipants() {
    var ids = [];
    Array.prototype.forEach.call(els.participants.querySelectorAll('input:checked'), function (input) {
      ids.push(input.value);
    });
    return ids;
  }

  function setParticipants(ids) {
    Array.prototype.forEach.call(els.participants.querySelectorAll('input'), function (input) {
      input.checked = ids.indexOf(input.value) !== -1;
    });
  }

  function populateCalendarSelect(selectedId) {
    els.calendar.innerHTML = state.calendars.map(function (calendar) {
      return '<option value="' + escapeHtml(calendar.id) + '">' +
        escapeHtml(calendar.summary || '未命名日曆') + '</option>';
    }).join('');
    if (selectedId) { els.calendar.value = selectedId; }
  }

  function defaultCalendarId() {
    var found = null;
    state.calendars.forEach(function (calendar) {
      if ((calendar.summary || '') === DEFAULT_CALENDAR_NAME) { found = calendar; }
    });
    if (found) { return found.id; }
    var primary = null;
    state.calendars.forEach(function (calendar) {
      if (calendar.primary) { primary = calendar; }
    });
    return primary ? primary.id : (state.calendars[0] && state.calendars[0].id);
  }

  function updateAllDayFields() {
    var allDay = els.allDay.checked;
    els.startTimeWrap.classList.toggle('hidden', allDay);
    els.endTimeWrap.classList.toggle('hidden', allDay);
    els.allDayHelp.classList.toggle('hidden', !allDay);
  }

  function showFormError(message) {
    els.formError.textContent = message || '';
    els.formError.classList.toggle('hidden', !message);
  }

  function openModal() {
    els.modal.classList.remove('hidden');
    window.setTimeout(function () { els.title.focus(); }, 50);
  }

  function closeModal() {
    els.modal.classList.add('hidden');
    state.editingEvent = null;
    state.editingMaster = null;
    showFormError('');
  }

  function fillFormFromEvent(event) {
    var start = eventStart(event);
    var end = eventEnd(event);
    els.title.value = event.summary || '';
    populateCalendarSelect(event._calendarId || state.editingEvent._calendarId);
    setParticipants(event._participants || parseParticipants(event));
    els.allDay.checked = isAllDay(event);
    els.startDate.value = dateKey(start);
    els.startTime.value = formatTime(start);
    if (isAllDay(event)) {
      els.endDate.value = dateKey(addDays(end, -1));
      els.endTime.value = '10:00';
    } else {
      els.endDate.value = dateKey(end);
      els.endTime.value = formatTime(end);
    }
    els.location.value = event.location || '';
    els.description.value = stripParticipantMarker(event.description || '');
    updateAllDayFields();
  }

  function recurrenceValue(event) {
    var rules = event && event.recurrence ? event.recurrence.join('\n') : '';
    return rules.indexOf('FREQ=WEEKLY') !== -1 ? 'weekly' : '';
  }

  function openCreate(date) {
    if (!state.accessToken) {
      setStatus('公開唯讀模式：要新增活動，請先使用 Google 登入。', true);
      return;
    }
    if (!state.calendars.length) {
      setStatus('請先登入並同步日曆。', true);
      return;
    }
    state.editingEvent = null;
    state.editingMaster = null;
    state.initialRecurrenceValue = '';
    els.modalTitle.textContent = '新增活動';
    els.deleteBtn.classList.add('hidden');
    els.editScopeWrap.classList.add('hidden');
    els.recurrenceWrap.classList.remove('hidden');
    els.calendar.disabled = false;
    els.title.value = '';
    populateCalendarSelect(defaultCalendarId());
    setParticipants(MEMBERS.map(function (member) { return member.id; }));
    els.allDay.checked = false;
    els.startDate.value = date || state.selectedDate || dateKey(new Date());
    els.endDate.value = els.startDate.value;
    els.startTime.value = '09:00';
    els.endTime.value = '10:00';
    els.location.value = '';
    els.description.value = '';
    els.recurrence.value = '';
    updateAllDayFields();
    showFormError('');
    openModal();
  }

  function selectedEditScope() {
    var checked = els.form.querySelector('input[name="editScope"]:checked');
    return checked ? checked.value : 'single';
  }

  function openEdit(event) {
    if (!state.accessToken) {
      setStatus('公開唯讀模式：要修改活動，請先使用 Google 登入。', true);
      return;
    }
    state.editingEvent = event;
    state.editingMaster = null;
    els.modalTitle.textContent = '修改活動';
    els.deleteBtn.classList.remove('hidden');
    fillFormFromEvent(event);

    var isRecurringInstance = !!event.recurringEventId;
    Array.prototype.forEach.call(
      els.form.querySelectorAll('input[name="editScope"]'),
      function (radio) { radio.checked = radio.value === 'single'; }
    );
    els.editScopeWrap.classList.toggle('hidden', !isRecurringInstance);
    els.recurrenceWrap.classList.toggle('hidden', isRecurringInstance && selectedEditScope() === 'single');
    els.calendar.disabled = isRecurringInstance;
    state.initialRecurrenceValue = '';
    els.recurrence.value = '';
    showFormError('');
    openModal();
  }

  function handleEditScopeChange() {
    var event = state.editingEvent;
    if (!event || !event.recurringEventId) { return; }
    var scope = selectedEditScope();
    els.recurrenceWrap.classList.toggle('hidden', scope === 'single');

    if (scope === 'single') {
      fillFormFromEvent(event);
      els.calendar.disabled = true;
      return;
    }

    showFormError('正在讀取整個重複系列…');
    var path = '/calendars/' + encodeURIComponent(event._calendarId) +
      '/events/' + encodeURIComponent(event.recurringEventId);
    apiFetch(path).then(function (master) {
      master._calendarId = event._calendarId;
      master._calendarName = event._calendarName;
      master._calendarColor = event._calendarColor;
      master._participants = parseParticipants(master);
      state.editingMaster = master;
      fillFormFromEvent(master);
      els.calendar.disabled = true;
      state.initialRecurrenceValue = recurrenceValue(master);
      els.recurrence.value = state.initialRecurrenceValue;
      showFormError('');
    }).catch(function (error) {
      showFormError('未能讀取重複系列：' + (error.message || '請稍後再試。'));
    });
  }

  function buildEventBody() {
    var participants = selectedParticipants();
    if (!participants.length) {
      throw new Error('請至少選擇一位參與家人。');
    }
    if (!els.startDate.value || !els.endDate.value) {
      throw new Error('請填寫開始及結束日期。');
    }

    var body = {
      summary: els.title.value.trim(),
      location: els.location.value.trim(),
      description: descriptionWithParticipants(els.description.value, participants)
    };
    if (!body.summary) { throw new Error('請填寫活動名稱。'); }

    if (els.allDay.checked) {
      if (els.endDate.value < els.startDate.value) {
        throw new Error('結束日期不可早於開始日期。');
      }
      body.start = { date: els.startDate.value };
      body.end = { date: dateKey(addDays(parseDateKey(els.endDate.value), 1)) };
    } else {
      if (!els.startTime.value || !els.endTime.value) {
        throw new Error('請填寫開始及結束時間。');
      }
      var startText = els.startDate.value + 'T' + els.startTime.value + ':00';
      var endText = els.endDate.value + 'T' + els.endTime.value + ':00';
      if (endText <= startText) {
        throw new Error('結束時間必須遲於開始時間。');
      }
      body.start = { dateTime: startText, timeZone: TIME_ZONE };
      body.end = { dateTime: endText, timeZone: TIME_ZONE };
    }
    return body;
  }

  function weeklyRule(startDateKey) {
    var day = parseDateKey(startDateKey).getDay();
    return ['RRULE:FREQ=WEEKLY;BYDAY=' + WEEKDAY_CODES[day]];
  }

  function saveEvent(event) {
    event.preventDefault();
    var body;
    try {
      body = buildEventBody();
    } catch (error) {
      showFormError(error.message);
      return;
    }

    els.saveBtn.disabled = true;
    els.saveBtn.textContent = '正在同步…';
    showFormError('');

    var request;
    var editing = state.editingEvent;

    if (!editing) {
      if (els.recurrence.value === 'weekly') {
        body.recurrence = weeklyRule(els.startDate.value);
      }
      request = apiFetch('/calendars/' + encodeURIComponent(els.calendar.value) + '/events', {
        method: 'POST',
        body: body
      });
    } else if (editing.recurringEventId && selectedEditScope() === 'series') {
      if (!state.editingMaster) {
        showFormError('重複系列尚未讀取完成，請稍等或改選「只改這一次」。');
        els.saveBtn.disabled = false;
        els.saveBtn.textContent = '儲存並同步';
        return;
      }
      if (els.recurrence.value !== state.initialRecurrenceValue) {
        body.recurrence = els.recurrence.value === 'weekly' ?
          weeklyRule(els.startDate.value) : [];
      }
      request = apiFetch(
        '/calendars/' + encodeURIComponent(editing._calendarId) +
        '/events/' + encodeURIComponent(editing.recurringEventId),
        { method: 'PATCH', body: body }
      );
    } else {
      var targetCalendarId = els.calendar.value;
      var patchPath = '/calendars/' + encodeURIComponent(targetCalendarId) +
        '/events/' + encodeURIComponent(editing.id);
      if (!editing.recurringEventId && targetCalendarId !== editing._calendarId) {
        request = apiFetch(
          '/calendars/' + encodeURIComponent(editing._calendarId) +
          '/events/' + encodeURIComponent(editing.id) + '/move' +
          queryString({ destination: targetCalendarId }),
          { method: 'POST' }
        ).then(function () {
          return apiFetch(patchPath, { method: 'PATCH', body: body });
        });
      } else {
        // 對重複活動的單次發生作 PATCH，Google 會為該次建立例外。
        request = apiFetch(
          '/calendars/' + encodeURIComponent(editing._calendarId) +
          '/events/' + encodeURIComponent(editing.id),
          { method: 'PATCH', body: body }
        );
      }
    }

    request.then(function () {
      closeModal();
      setStatus('活動已儲存並同步到 Google 日曆。');
      return loadCalendarsAndEvents();
    }).catch(function (error) {
      showFormError('儲存失敗：' + (error.message || '請稍後再試。'));
    }).then(function () {
      els.saveBtn.disabled = false;
      els.saveBtn.textContent = '儲存並同步';
    });
  }

  function deleteEvent() {
    var editing = state.editingEvent;
    if (!editing) { return; }
    var scope = editing.recurringEventId ? selectedEditScope() : 'single';
    var message = scope === 'series' ?
      '確定要刪除整個重複系列嗎？Google 日曆中的所有發生都會被刪除。' :
      '確定要刪除這個活動嗎？';
    if (!window.confirm(message)) { return; }

    var eventId = scope === 'series' ? editing.recurringEventId : editing.id;
    els.deleteBtn.disabled = true;
    apiFetch(
      '/calendars/' + encodeURIComponent(editing._calendarId) +
      '/events/' + encodeURIComponent(eventId),
      { method: 'DELETE' }
    ).then(function () {
      closeModal();
      setStatus(scope === 'series' ? '整個重複系列已刪除。' : '活動已刪除。');
      return loadCalendarsAndEvents();
    }).catch(function (error) {
      showFormError('刪除失敗：' + (error.message || '請稍後再試。'));
    }).then(function () {
      els.deleteBtn.disabled = false;
    });
  }

  function bindEvents() {
    els.loginBtn.addEventListener('click', login);
    els.logoutBtn.addEventListener('click', logout);
    els.syncBtn.addEventListener('click', function () {
      if (state.accessToken) { loadCalendarsAndEvents(); }
      else { loadPublicCalendarsAndEvents(); }
    });
    els.addBtn.addEventListener('click', function () { openCreate(state.selectedDate); });

    function movePeriod(direction) {
      var selected = parseDateKey(state.selectedDate);
      if (state.view === 'month') {
        selected = addMonthsToDate(selected, direction);
      } else if (state.view === 'week') {
        selected = addDays(selected, direction * 7);
      } else {
        selected = addDays(selected, direction);
      }
      state.selectedDate = dateKey(selected);
      state.cursor = startOfMonth(selected);
      reloadAfterNavigation();
    }

    function setView(view) {
      state.view = view;
      state.cursor = startOfMonth(parseDateKey(state.selectedDate));
      reloadAfterNavigation();
    }

    els.prevBtn.addEventListener('click', function () { movePeriod(-1); });
    els.nextBtn.addEventListener('click', function () { movePeriod(1); });
    els.todayBtn.addEventListener('click', function () {
      state.cursor = startOfMonth(new Date());
      state.selectedDate = dateKey(new Date());
      reloadAfterNavigation();
    });
    els.monthViewBtn.addEventListener('click', function () { setView('month'); });
    els.weekViewBtn.addEventListener('click', function () { setView('week'); });
    els.dayViewBtn.addEventListener('click', function () { setView('day'); });
    els.listViewBtn.addEventListener('click', function () { setView('list'); });

    els.allDay.addEventListener('change', updateAllDayFields);
    els.allMembersBtn.addEventListener('click', function () {
      setParticipants(MEMBERS.map(function (member) { return member.id; }));
    });
    Array.prototype.forEach.call(
      els.form.querySelectorAll('input[name="editScope"]'),
      function (radio) { radio.addEventListener('change', handleEditScopeChange); }
    );
    els.form.addEventListener('submit', saveEvent);
    els.deleteBtn.addEventListener('click', deleteEvent);
    $('closeModalBtn').addEventListener('click', closeModal);
    $('cancelBtn').addEventListener('click', closeModal);
    els.modal.addEventListener('click', function (event) {
      if (event.target === els.modal) { closeModal(); }
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !els.modal.classList.contains('hidden')) {
        closeModal();
      }
    });
  }

  function init() {
    buildParticipantInputs();
    bindEvents();
    if (isConfigured()) { initTokenClient(); }
    renderAll();
    updateAuthButtons();
    if (hasPublicReadOnly()) {
      // 公開唯讀模式：唔使登入，載入即顯示。
      loadPublicCalendarsAndEvents();
    } else if (!isConfigured()) {
      els.setupNotice.classList.remove('hidden');
      setStatus('尚未設定 Google Client ID；目前只顯示介面，未有同步任何資料。', true);
    } else {
      setStatus('請使用 Google 登入，以讀取及同步你的日曆。');
    }
  }

  init();
}());
