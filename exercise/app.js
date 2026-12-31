(function () {
  'use strict';

  var PEOPLE = ['爸爸', '媽媽', '家姐', '細佬', '細妹', '朋友'];
  var guests = loadGuests();
  var EXERCISES = [
    { id: 'stepping', name: '原地踏步', emoji: '👣', type: 'reps', diff: 'easy', kcal: 0.08, hint: '原地慢慢踏步，左右腳輪流抬起少少就得。' },
    { id: 'jumpclap', name: '跳起拍手', emoji: '👏', type: 'reps', diff: 'easy', kcal: 0.12, hint: '輕輕跳起，喺頭上面拍手，落地再嚟。' },
    { id: 'twofootjump', name: '雙腳跳', emoji: '🐰', type: 'reps', diff: 'easy', kcal: 0.12, hint: '雙腳一齊輕輕跳起，落地企穩。' },
    { id: 'chairsquat', name: '企起坐低', emoji: '🪑', type: 'reps', diff: 'easy', kcal: 0.12, hint: '後面放張椅，慢慢坐低掂一掂椅，再企起身。' },
    { id: 'bearcrawl', name: '熊爬', emoji: '🐻', type: 'timer', diff: 'easy', kcal: 0.10, hint: '手腳掂地慢慢爬，攰就停。開鏡頭會計時，或者手動加秒。' },
    { id: 'frogjump', name: '青蛙跳', emoji: '🐸', type: 'reps', diff: 'easy', kcal: 0.18, hint: '蹲低扮青蛙，向前輕輕跳一下，企穩再跳。' },
    { id: 'balance', name: '單腳企平衡', emoji: '🦩', type: 'timer', diff: 'easy', kcal: 0.04, hint: '扶住牆或者椅，單腳企，睇吓企到幾多秒。' },
    { id: 'stretch', name: '伸展摸腳趾', emoji: '🙆', type: 'reps', diff: 'easy', kcal: 0.05, hint: '舉高手伸展，再慢慢彎腰摸腳趾，唔使勉強。' },
    { id: 'legkick', name: '踢腿', emoji: '🦵', type: 'reps', diff: 'easy', kcal: 0.10, hint: '扶住椅，左右腳輪流向前輕輕踢。' },
    { id: 'dancespin', name: '轉圈跳舞', emoji: '💃', type: 'timer', diff: 'easy', kcal: 0.10, hint: '跟住音樂轉圈跳舞，唔好轉到頭暈。開鏡頭會計時。' },
    { id: 'squat', name: '深蹲', emoji: '🦵', type: 'reps', diff: 'mid', kcal: 0.32, hint: '企喺鏡頭前，全身入鏡，慢慢蹲低再企直。' },
    { id: 'jumpingjack', name: '開合跳', emoji: '⭐', type: 'reps', diff: 'mid', kcal: 0.20, hint: '全身入鏡，手腳一齊開，一齊合。' },
    { id: 'highknees', name: '高抬腿', emoji: '🏃', type: 'reps', diff: 'mid', kcal: 0.18, hint: '全身入鏡，左右膝輪流抬高。' },
    { id: 'lunge', name: '弓步蹲', emoji: '🚶', type: 'reps', diff: 'mid', kcal: 0.30, hint: '側身對鏡頭，一腳踏前蹲低再企直。' },
    { id: 'pushup', name: '掌上壓', emoji: '💪', type: 'reps', diff: 'hard', kcal: 0.29, hint: '側身對鏡頭，身體成一直線，屈手再撐直。' },
    { id: 'situp', name: '仰臥起坐', emoji: '🧘', type: 'reps', diff: 'hard', kcal: 0.25, hint: '側身對鏡頭，躺低再坐起。' },
    { id: 'burpee', name: '波比跳', emoji: '🔥', type: 'reps', diff: 'hard', kcal: 0.50, hint: '全身入鏡，蹲低手掂地，再跳起舉手。' },
    { id: 'plank', name: '平板支撐', emoji: '⏱️', type: 'timer', diff: 'hard', kcal: 0.08, hint: '側身對鏡頭，身體成一直線。鏡頭偵測到姿勢先會計時；亦可手動加秒。' }
  ];

  var mode = 'personal';
  var filter = 'all';
  var baseHipY = null;
  var person = PEOPLE[2];
  var current = null;
  var count = 0;
  var stream = null;
  var landmarker = null;
  var rafId = null;
  var lastVideoTime = -1;
  var phase = 'up';
  var lastCountAt = 0;
  var plankLastTick = 0;
  var race = { counts: [0, 0], timer: null, left: 30, running: false };

  function $(id) { return document.getElementById(id); }
  function exById(id) { for (var i = 0; i < EXERCISES.length; i++) if (EXERCISES[i].id === id) return EXERCISES[i]; return null; }
  function loadRecords() { try { return JSON.parse(localStorage.getItem('exerciseRecordsV1') || '[]'); } catch (e) { return []; } }
  function saveRecords(r) { try { localStorage.setItem('exerciseRecordsV1', JSON.stringify(r)); } catch (e) {} }
  function loadWeights() { try { return JSON.parse(localStorage.getItem('exerciseWeightsV1') || '{}'); } catch (e) { return {}; } }
  function loadGuests() { try { var g = JSON.parse(localStorage.getItem('exerciseGuestsV1') || '[]'); return Array.isArray(g) ? g.filter(function(x){return typeof x==='string' && x;}) : []; } catch (e) { return []; } }
  function saveGuests() { try { localStorage.setItem('exerciseGuestsV1', JSON.stringify(guests)); } catch (e) {} }
  function allPeople() { var out = PEOPLE.slice(); guests.forEach(function(g){ if (out.indexOf(g) < 0) out.push(g); }); return out; }
  function esc(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function setStatus(msg) { $('statusMsg').textContent = msg; }

  function speak(text) {
    if (!$('speakToggle').checked || !window.speechSynthesis) return;
    var voices = speechSynthesis.getVoices(), v = null, i;
    for (i = 0; i < voices.length; i++) {
      if (/zh[-_]HK|yue/i.test(voices[i].lang) || /Cantonese|Sin-ji/i.test(voices[i].name)) { v = voices[i]; break; }
    }
    if (!v) return; // 冇粵語聲就唔讀，唔用普通話代替
    var u = new SpeechSynthesisUtterance(text);
    u.voice = v; u.lang = v.lang; u.rate = 1.0;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }

  function updateCount() {
    $('countBadge').textContent = current && current.type === 'timer' ? count + '秒' : count;
  }
  function addCount(n) {
    count = Math.max(0, count + n);
    updateCount();
    if (n > 0 && current && current.type === 'reps') speak(String(count));
  }

  // ---------- Home ----------
  function renderPeople() {
    var box = $('personBtns'); box.innerHTML = '';
    allPeople().forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'personBtn' + (p === person ? ' selected' : '');
      b.textContent = p;
      b.onclick = function () { person = p; renderPeople(); syncWeight(); };
      box.appendChild(b);
    });
  }
  function renderGuests() {
    var box = $('guestList'); box.innerHTML = '';
    guests.forEach(function (g) {
      var chip = document.createElement('span'); chip.className = 'guestChip';
      var label = document.createElement('span'); label.textContent = '👋 ' + g; chip.appendChild(label);
      var rm = document.createElement('button'); rm.type = 'button'; rm.textContent = '✕';
      rm.setAttribute('aria-label', '移除朋友 ' + g);
      rm.onclick = function () {
        if (!confirm('移除朋友「' + g + '」？佢之前嘅運動記錄會保留。')) return;
        guests = guests.filter(function (x) { return x !== g; }); saveGuests();
        if (person === g) person = '家姐';
        renderPeople(); renderGuests(); renderRaceOptions(); syncWeight(); renderLeaderboard();
      };
      chip.appendChild(rm); box.appendChild(chip);
    });
  }
  function renderRaceOptions() {
    var cur1 = $('raceP1').value, cur2 = $('raceP2').value;
    ['raceP1', 'raceP2'].forEach(function (id) {
      var sel = $(id); sel.innerHTML = '';
      allPeople().forEach(function (p) {
        var o = document.createElement('option'); o.value = p; o.textContent = p; sel.appendChild(o);
      });
    });
    var people = allPeople();
    $('raceP1').value = people.indexOf(cur1) >= 0 ? cur1 : '家姐';
    $('raceP2').value = people.indexOf(cur2) >= 0 ? cur2 : '細佬';
    if ($('raceP1').value === $('raceP2').value) $('raceP2').value = people.indexOf('朋友') >= 0 && $('raceP1').value !== '朋友' ? '朋友' : '細佬';
  }
  function addGuest() {
    var name = $('guestNameInput').value.replace(/^\s+|\s+$/g, '');
    if (!name) { alert('入朋友個名先啦！'); return; }
    if (allPeople().indexOf(name) >= 0) { person = name; }
    else { guests.push(name); saveGuests(); person = name; }
    $('guestNameInput').value = '';
    renderPeople(); renderGuests(); renderRaceOptions(); syncWeight(); renderLeaderboard();
    if (mode === 'race') { $('raceP2').value = name; }
  }
  function syncWeight() {
    var w = loadWeights()[person];
    $('weightInput').value = w ? w : '';
  }
  function diffLabel(d){ return d==='easy'?'🌱 簡單':(d==='mid'?'中等':'🔥 挑戰'); }
  function renderExercises() {
    var grid = $('exerciseGrid'); grid.innerHTML = '';
    EXERCISES.forEach(function (ex) {
      if (filter==='easy' && ex.diff!=='easy') return;
      if (filter==='challenge' && ex.diff==='easy') return;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'exBtn';
      b.innerHTML = '<span class="emoji">' + ex.emoji + '</span>' + ex.name +
        '<span class="sub">' + (ex.type === 'timer' ? '計時' : '數次數') + '</span>' +
        '<span class="diff '+(ex.diff==='mid'?'mid':ex.diff==='hard'?'hard':'')+'">'+diffLabel(ex.diff)+'</span>';
      b.onclick = function () { startPlay(ex); };
      grid.appendChild(b);
    });
  }
  function weekStart(d) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var day = (x.getDay() + 6) % 7; // Monday first
    x.setDate(x.getDate() - day);
    return x;
  }
  function renderLeaderboard() {
    var start = weekStart(new Date()).getTime();
    var totals = {};
    allPeople().forEach(function (p) { totals[p] = { reps: 0, secs: 0, kcal: 0, sessions: 0 }; });
    loadRecords().forEach(function (r) {
      if (new Date(r.date).getTime() < start || !r.person) return;
      if (!totals[r.person]) totals[r.person] = { reps: 0, secs: 0, kcal: 0, sessions: 0 };
      totals[r.person].reps += r.count || 0;
      totals[r.person].secs += r.seconds || 0;
      totals[r.person].kcal += r.calories || 0;
      totals[r.person].sessions += 1;
    });
    var rows = Object.keys(totals).sort(function (a, b) {
      return (totals[b].reps + totals[b].secs / 5) - (totals[a].reps + totals[a].secs / 5);
    });
    var html = '<table><tr><th>家人</th><th>次數</th><th>計時(秒)</th><th>節數</th><th>約 kcal</th></tr>';
    var any = false;
    rows.forEach(function (p, i) {
      var t = totals[p]; if (t.sessions) any = true;
      html += '<tr><td>' + (i === 0 && t.sessions ? '👑 ' : '') + esc(p) + '</td><td>' + t.reps +
        '</td><td>' + t.secs + '</td><td>' + t.sessions + '</td><td>' + Math.round(t.kcal) + '</td></tr>';
    });
    html += '</table>' + (any ? '' : '<p class="empty">今個星期未有記錄，快啲做第一節啦！</p>');
    $('leaderboard').innerHTML = html;
  }

  function setMode(m) {
    mode = m;
    $('modePersonal').className = 'bigBtn' + (m === 'personal' ? ' selected' : '');
    $('modeRace').className = 'bigBtn' + (m === 'race' ? ' selected' : '');
    $('personBox').className = m === 'personal' ? '' : 'hidden';
    $('raceBox').className = m === 'race' ? '' : 'hidden';
  }

  // ---------- Play ----------
  function startPlay(ex) {
    current = ex; count = 0; phase = 'up'; baseHipY = null; plankLastTick = Date.now();
    $('homeScreen').className = 'hidden';
    $('playScreen').className = '';
    $('playTitle').textContent = ex.emoji + ' ' + ex.name;
    $('playHint').textContent = ex.hint;
    if (mode === 'race') {
      $('personalPlay').className = 'hidden';
      $('racePlay').className = '';
      race.counts = [0, 0]; race.left = 30; race.running = false;
      $('raceTimer').textContent = '30';
      $('raceResult').textContent = '';
      $('raceStartBtn').disabled = false;
      renderRace();
    } else {
      $('racePlay').className = 'hidden';
      $('personalPlay').className = '';
      setStatus(person + '，準備好就開鏡頭，或者直接手動數。');
      updateCount();
    }
    window.scrollTo(0, 0);
  }
  function backHome() {
    stopCamera();
    if (race.timer) { clearInterval(race.timer); race.timer = null; }
    $('playScreen').className = 'hidden';
    $('homeScreen').className = '';
    renderLeaderboard();
  }
  function caloriesFor(ex, reps, secs) {
    var w = parseFloat($('weightInput').value) || 0;
    var factor = w ? w / 60 : 1; // 以 60kg 為基準估算
    if (ex.type === 'timer') return ex.kcal * secs * factor;
    return ex.kcal * reps * factor;
  }
  function finish() {
    if (!count) { setStatus('未有次數喎，做幾下先啦！'); return; }
    var weights = loadWeights();
    var w = parseFloat($('weightInput').value);
    if (w) { weights[person] = w; try { localStorage.setItem('exerciseWeightsV1', JSON.stringify(weights)); } catch (e) {} }
    var recs = loadRecords();
    recs.push({
      person: person, exercise: current.id, exerciseName: current.name,
      count: current.type === 'reps' ? count : 0,
      seconds: current.type === 'timer' ? count : 0,
      calories: Math.round(caloriesFor(current, count, count) * 10) / 10,
      date: new Date().toISOString()
    });
    saveRecords(recs);
    stopCamera();
    alert('好叻呀 ' + person + '！\n' + current.name + ' ' + count + (current.type === 'timer' ? ' 秒' : ' 下') + '，已儲存。');
    backHome();
  }

  // ---------- Race ----------
  function renderRace() {
    $('raceBtn1').textContent = $('raceP1').value + '\n' + race.counts[0] + ' 下\n（撳呢度 +1）';
    $('raceBtn2').textContent = $('raceP2').value + '\n' + race.counts[1] + ' 下\n（撳呢度 +1）';
  }
  function raceTap(i) {
    if (!race.running) return;
    race.counts[i] += 1; renderRace();
  }
  function startRace() {
    if ($('raceP1').value === $('raceP2').value) { $('raceResult').textContent = '兩位選手唔可以係同一個人喎。'; return; }
    race.counts = [0, 0]; race.left = 30; race.running = true;
    $('raceResult').textContent = '開始！';
    $('raceStartBtn').disabled = true;
    renderRace();
    race.timer = setInterval(function () {
      race.left -= 1;
      $('raceTimer').textContent = race.left;
      if (race.left <= 0) {
        clearInterval(race.timer); race.timer = null; race.running = false;
        $('raceStartBtn').disabled = false;
        var p1 = $('raceP1').value, p2 = $('raceP2').value;
        var msg = race.counts[0] === race.counts[1] ? '打和！兩個都好叻！' :
          '🏆 ' + (race.counts[0] > race.counts[1] ? p1 : p2) + ' 贏！';
        $('raceResult').textContent = msg;
        var recs = loadRecords(), now = new Date().toISOString();
        [p1, p2].forEach(function (p, i) {
          if (race.counts[i] > 0) recs.push({
            person: p, exercise: current.id, exerciseName: current.name,
            count: current.type === 'timer' ? 0 : race.counts[i],
            seconds: current.type === 'timer' ? race.counts[i] : 0,
            calories: Math.round(caloriesFor(current, race.counts[i], race.counts[i]) * 10) / 10,
            date: now
          });
        });
        saveRecords(recs);
      }
    }, 1000);
  }

  // ---------- Camera + pose ----------
  function cameraErrorText(err) {
    var name = err && err.name ? err.name : '';
    if (name === 'NotAllowedError' || name === 'SecurityError') {
      return '鏡頭俾人拒絕咗。\n請撳 Safari 網址列左邊嘅「aA」或者網站設定，容許使用相機，再重新整理頁面。\n如果之前撳咗「不允許」，去 iPad「設定 → Safari → 相機」揀「詢問」或者「允許」。\n而家可以先用手動數。';
    }
    if (name === 'NotFoundError' || name === 'OverconstrainedError') {
      return '搵唔到可用鏡頭。請檢查鏡頭有冇俾嘢遮住，再試一次。而家可以先用手動數。';
    }
    if (name === 'NotReadableError') {
      return '鏡頭俾其他 App 用緊。請閂咗其他用鏡頭嘅 App 再試。而家可以先用手動數。';
    }
    return '開唔到鏡頭（' + (name || '未知錯誤') + '）。請重新整理頁面再試。而家可以先用手動數。';
  }

  function stopCamera() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
    var v = $('cam'); if (v) v.srcObject = null;
    $('camPlaceholder').style.display = 'flex';
    $('startCamBtn').className = 'bigBtn primary';
    $('stopCamBtn').className = 'bigBtn hidden';
  }

  function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus('呢部裝置或者瀏覽器唔支援開鏡頭（要用 Safari 開呢頁）。而家用手動數啦。');
      return;
    }
    setStatus('開緊鏡頭…如果彈出嚟問，撳「允許」。');
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      .catch(function () { return navigator.mediaDevices.getUserMedia({ video: true, audio: false }); })
      .then(function (s) {
        stream = s;
        var v = $('cam');
        v.srcObject = s;
        v.setAttribute('playsinline', ''); v.muted = true;
        return v.play();
      })
      .then(function () {
        $('camPlaceholder').style.display = 'none';
        $('startCamBtn').className = 'bigBtn primary hidden';
        $('stopCamBtn').className = 'bigBtn';
        setStatus('鏡頭開咗！載入緊姿勢偵測…');
        loadPose();
      })
      .catch(function (err) { setStatus(cameraErrorText(err)); });
  }

  function loadPose() {
    var base = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
    import(base + '/vision_bundle.mjs').then(function (vision) {
      return vision.FilesetResolver.forVisionTasks(base + '/wasm').then(function (fileset) {
        var opts = {
          baseOptions: {
            modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
            delegate: 'GPU'
          },
          runningMode: 'VIDEO', numPoses: 1
        };
        return vision.PoseLandmarker.createFromOptions(fileset, opts).catch(function () {
          opts.baseOptions.delegate = 'CPU';
          return vision.PoseLandmarker.createFromOptions(fileset, opts);
        });
      });
    }).then(function (lm) {
      landmarker = lm;
      setStatus('姿勢偵測準備好，開始做啦！全身入鏡會數得準啲。');
      plankLastTick = Date.now();
      loopPose();
    }).catch(function () {
      setStatus('姿勢偵測載入唔到（可能網絡慢或者 iPad 太舊）。唔緊要，用下面「＋1 手動數」一樣玩得。');
    });
  }

  function loopPose() {
    if (!stream || !landmarker) return;
    var v = $('cam');
    if (v.readyState >= 2 && v.currentTime !== lastVideoTime) {
      lastVideoTime = v.currentTime;
      try {
        var res = landmarker.detectForVideo(v, performance.now());
        if (res && res.landmarks && res.landmarks[0]) onPose(res.landmarks[0]);
      } catch (e) { /* ignore frame errors */ }
    }
    rafId = requestAnimationFrame(loopPose);
  }

  function avg(a, b) { return (a + b) / 2; }
  function onPose(lm) {
    var now = Date.now();
    var shY = avg(lm[11].y, lm[12].y), hipY = avg(lm[23].y, lm[24].y);
    var kneeY = avg(lm[25].y, lm[26].y);
    var wrY = avg(lm[15].y, lm[16].y);
    var ankleSpread = Math.abs(lm[27].x - lm[28].x);
    var shoulderSpread = Math.abs(lm[11].x - lm[12].x) || 0.2;
    var id = current.id;

    function rep() {
      if (now - lastCountAt < 450) return;
      lastCountAt = now; addCount(1);
    }

    if (baseHipY === null) baseHipY = hipY;
    if (id === 'bearcrawl' || id === 'balance' || id === 'dancespin') {
      if (now - plankLastTick >= 1000) { plankLastTick = now; addCount(1); }
      return;
    }
    if (id === 'plank') {
      var horizontal = Math.abs(shY - hipY) < 0.16 && Math.abs(hipY - avg(lm[27].y, lm[28].y)) < 0.22;
      if (horizontal && now - plankLastTick >= 1000) { plankLastTick = now; addCount(1); }
      else if (!horizontal) plankLastTick = now;
      return;
    }
    if (id === 'squat' || id === 'lunge') {
      if (phase === 'up' && hipY > kneeY - 0.06) phase = 'down';
      else if (phase === 'down' && hipY < kneeY - 0.20) { phase = 'up'; rep(); }
    } else if (id === 'jumpingjack') {
      var open = wrY < shY - 0.12 && ankleSpread > shoulderSpread * 1.15;
      var closed = wrY > shY + 0.10 && ankleSpread < shoulderSpread * 0.9;
      if (phase === 'up' && open) phase = 'down';
      else if (phase === 'down' && closed) { phase = 'up'; rep(); }
    } else if (id === 'highknees') {
      var leftUp = lm[25].y < hipY + 0.04, rightUp = lm[26].y < hipY + 0.04;
      if (phase !== 'left' && leftUp && !rightUp) { phase = 'left'; rep(); }
      else if (phase !== 'right' && rightUp && !leftUp) { phase = 'right'; rep(); }
      else if (!leftUp && !rightUp) phase = 'up';
    } else if (id === 'pushup') {
      var elbowY = avg(lm[13].y, lm[14].y);
      if (phase === 'up' && shY > elbowY - 0.04) phase = 'down';
      else if (phase === 'down' && shY < elbowY - 0.16) { phase = 'up'; rep(); }
    } else if (id === 'situp') {
      if (phase === 'up' && shY > hipY - 0.10) phase = 'down';
      else if (phase === 'down' && shY < hipY - 0.24) { phase = 'up'; rep(); }
    } else if (id === 'burpee') {
      if (phase === 'up' && hipY > kneeY - 0.05 && wrY > hipY) phase = 'down';
      else if (phase === 'down' && wrY < shY - 0.20 && hipY < kneeY - 0.18) { phase = 'up'; rep(); }
    } else if (id === 'stepping' || id === 'legkick') {
      var lUp = lm[25].y < hipY + 0.10, rUp = lm[26].y < hipY + 0.10;
      if (phase !== 'left' && lUp && !rUp) { phase = 'left'; rep(); }
      else if (phase !== 'right' && rUp && !lUp) { phase = 'right'; rep(); }
      else if (!lUp && !rUp) phase = 'up';
    } else if (id === 'jumpclap') {
      var handsUp = wrY < shY - 0.18 && Math.abs(lm[15].x - lm[16].x) < shoulderSpread * 0.7;
      if (phase === 'up' && handsUp) phase = 'down';
      else if (phase === 'down' && wrY > shY) { phase = 'up'; rep(); }
    } else if (id === 'twofootjump') {
      if (phase === 'up' && hipY < baseHipY - 0.045) phase = 'down';
      else if (phase === 'down' && hipY > baseHipY - 0.015) { phase = 'up'; rep(); }
      if (phase === 'up') baseHipY = baseHipY * 0.95 + hipY * 0.05;
    } else if (id === 'chairsquat' || id === 'frogjump') {
      if (phase === 'up' && hipY > kneeY - 0.02) phase = 'down';
      else if (phase === 'down' && hipY < kneeY - 0.16) { phase = 'up'; rep(); }
    } else if (id === 'stretch') {
      if (phase === 'up' && wrY > hipY + 0.12) phase = 'down';
      else if (phase === 'down' && wrY < shY - 0.15) { phase = 'up'; rep(); }
    }
  }

  // ---------- Init ----------
  renderRaceOptions();
  $('raceP1').value = '家姐'; $('raceP2').value = '細佬';
  renderPeople(); renderGuests(); syncWeight(); renderExercises(); renderLeaderboard();
  $('addGuestBtn').onclick = addGuest;
  $('guestNameInput').onkeydown = function (e) { if (e.key === 'Enter' || e.keyCode === 13) addGuest(); };
  var fbs=document.querySelectorAll('.filterBtn');
  for (var fi=0; fi<fbs.length; fi++) (function(btn){ btn.onclick=function(){ filter=btn.getAttribute('data-filter'); for(var j=0;j<fbs.length;j++) fbs[j].className='filterBtn'+(fbs[j]===btn?' selected':''); renderExercises(); }; })(fbs[fi]);
  $('modePersonal').onclick = function () { setMode('personal'); };
  $('modeRace').onclick = function () { setMode('race'); };
  $('backBtn').onclick = backHome;
  $('startCamBtn').onclick = startCamera;
  $('stopCamBtn').onclick = function () { stopCamera(); setStatus('鏡頭停咗，可以手動數，或者再開鏡頭。'); };
  $('plusBtn').onclick = function () { addCount(1); };
  $('minusBtn').onclick = function () { addCount(-1); };
  $('finishBtn').onclick = finish;
  $('raceBtn1').onclick = function () { raceTap(0); };
  $('raceBtn2').onclick = function () { raceTap(1); };
  $('raceStartBtn').onclick = startRace;
  $('clearBtn').onclick = function () {
    if (confirm('真係清除全部運動記錄？')) { saveRecords([]); renderLeaderboard(); }
  };
})();
