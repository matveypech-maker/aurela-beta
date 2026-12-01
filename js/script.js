var USDT_RUB_RATE = 78.55;
var FOUNDER_CODE = 'AURELA2026';

window.toggleTheme = function() {
  var isLight = document.body.classList.toggle('light');
  localStorage.setItem('aur_theme', isLight ? 'light' : 'dark');
  var btn = document.getElementById('theme-btn');
  if (btn) btn.innerText = isLight ? '🌙' : '☀️';
};
if (localStorage.getItem('aur_theme') === 'light') {
  document.body.classList.add('light');
  var tBtn = document.getElementById('theme-btn');
  if (tBtn) tBtn.innerText = '🌙';
}

function makeDefaultAva(letter) {
  var c = document.createElement('canvas'); c.width = 120; c.height = 120;
  var x = c.getContext('2d'); x.fillStyle = '#12121a'; x.fillRect(0, 0, 120, 120);
  x.strokeStyle = '#e5c158'; x.lineWidth = 4; x.strokeRect(4, 4, 112, 112);
  x.fillStyle = '#e5c158'; x.font = 'bold 52px serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText((letter || 'A').toUpperCase(), 60, 62);
  return c.toDataURL('image/png');
}

var logoImg = document.getElementById('brand-logo');
if (logoImg) logoImg.onerror = function() { logoImg.src = makeDefaultAva('A'); };

function makeArt(t) {
  var c = document.createElement('canvas'); c.width = 280; c.height = 220;
  var x = c.getContext('2d'); x.fillStyle = '#09090d'; x.fillRect(0, 0, 280, 220);
  x.strokeStyle = '#e5c158'; x.lineWidth = 3;
  if (t === 1) { x.beginPath(); x.arc(140, 110, 55, 0, Math.PI * 2); x.stroke(); }
  else if (t === 2) { x.strokeRect(85, 55, 110, 110); }
  else { x.beginPath(); x.moveTo(140, 45); x.lineTo(200, 165); x.lineTo(80, 165); x.closePath(); x.stroke(); }
  return c.toDataURL('image/png');
}

function safeLoad(key, fallback) {
  try { var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
  catch (e) { return fallback; }
}

var accounts = safeLoad('aur_accs_v2', {});
var currentNick = localStorage.getItem('aur_cur_v2');

if (Object.keys(accounts).length === 0) {
  accounts['Founder'] = {
    nick: 'Founder', pass: '1234', isFounder: true,
    bio: 'Основатель и создатель платформы AURELA 1.0.',
    avatar: makeDefaultAva('F'), bal: 100, txs: []
  };
  currentNick = 'Founder';
}

var items = safeLoad('aur_items_v2', [
  { id: 1, title: "Genesis I: Сфера", creator: "@AURELA", creatorFounder: true, owner: "@AURELA", desc: "Первый официальный цифровой экземпляр галереи AURELA 1.0.", price: 25, onSale: true, showcase: true, img: makeArt(1), hist: [{ d: "30.11.2026", b: "Выпуск @AURELA", p: 25, r: "Старт 1/1" }] },
  { id: 2, title: "Genesis II: Квадрат", creator: "@AURELA", creatorFounder: true, owner: "@AURELA", desc: "Второй генезис-токен. Строгая геометрия в единственном экземпляре.", price: 40, onSale: true, showcase: true, img: makeArt(2), hist: [{ d: "30.11.2026", b: "Выпуск @AURELA", p: 40, r: "Старт 1/1" }] },
  { id: 3, title: "Genesis III: Пирамида", creator: "@AURELA", creatorFounder: true, owner: "@AURELA", desc: "Третий стартовый лот официальной коллекции сайта AURELA.", price: 55, onSale: true, showcase: true, img: makeArt(3), hist: [{ d: "30.11.2026", b: "Выпуск @AURELA", p: 55, r: "Старт 1/1" }] }
]);

function getCurUser() { return currentNick && accounts[currentNick] ? accounts[currentNick] : null; }
function badgeHtml(isF) { return isF ? '<span class="v-check" title="Создатель AURELA">✓</span>' : ''; }

window.saveState = function() {
  try {
    localStorage.setItem('aur_accs_v2', JSON.stringify(accounts));
    if (currentNick) localStorage.setItem('aur_cur_v2', currentNick);
    else localStorage.removeItem('aur_cur_v2');
    localStorage.setItem('aur_items_v2', JSON.stringify(items));
  } catch (e) {
    alert('Память браузера заполнена! Скачайте бэкап в Профиле.');
  }
  var u = getCurUser();
  if (u) {
    document.getElementById('bal').innerText = u.bal.toFixed(2);
    document.getElementById('top-nick').innerHTML = '@' + u.nick + badgeHtml(u.isFounder);
    document.getElementById('top-ava').src = u.avatar;
  } else {
    document.getElementById('bal').innerText = '0.00';
    document.getElementById('top-nick').innerText = 'Войти';
    document.getElementById('top-ava').src = makeDefaultAva('?');
  }
};

window.handleTopAuth = function() { if (getCurUser()) window.go('prof'); else window.openAuthModal(); };

window.openAuthModal = function() {
  var box = document.getElementById('saved-accs-box'), list = document.getElementById('saved-accs-list'), keys = Object.keys(accounts);
  if (keys.length > 0) {
    box.style.display = 'block'; list.innerHTML = '';
    keys.forEach(function(k) {
      var btn = document.createElement('button'); btn.type = 'button'; btn.className = 't-btn'; btn.style.flex = 'none';
      btn.innerHTML = '@' + accounts[k].nick + badgeHtml(accounts[k].isFounder);
      btn.onclick = function() { document.getElementById('auth-nick').value = accounts[k].nick; };
      list.appendChild(btn);
    });
  } else { box.style.display = 'none'; }
  document.getElementById('auth-modal').classList.add('open');
};

window.submitAuth = function() {
  var n = document.getElementById('auth-nick').value.trim().replace(/^@/, '');
  var p = document.getElementById('auth-pass').value.trim();
  var sec = document.getElementById('auth-secret').value.trim();
  if (n.length < 2) return alert('Никнейм от 2 символов');
  if (p.length < 4) return alert('Пароль от 4 символов');
  if (accounts[n]) {
    if (accounts[n].pass !== p) return alert('Неверный пароль для @' + n);
    if (sec === FOUNDER_CODE) accounts[n].isFounder = true;
  } else {
    accounts[n] = { nick: n, pass: p, isFounder: (sec === FOUNDER_CODE), bio: sec === FOUNDER_CODE ? 'Создатель платформы AURELA.' : 'Коллекционер AURELA.', avatar: makeDefaultAva(n.charAt(0)), bal: 0, txs: [] };
  }
  currentNick = n; document.getElementById('auth-secret').value = '';
  window.saveState(); window.closeModal('auth-modal');
  if (document.getElementById('prof').classList.contains('active')) window.drawProfile();
};

window.logoutAccount = function() { currentNick = null; window.saveState(); window.go('home'); window.openAuthModal(); };
window.go = function(id) {
  if ((id === 'prof' || id === 'art' || id === 'dep') && !getCurUser()) { window.openAuthModal(); return; }
  document.querySelectorAll('.section').forEach(function(el) { el.classList.remove('active'); });
  document.querySelectorAll('.tab-btn').forEach(function(el) { el.classList.remove('active'); });
  document.getElementById(id).classList.add('active');
  document.getElementById('b-' + id).classList.add('active');
  if (id === 'home') window.drawHome();
  if (id === 'mkt') window.drawMkt();
  if (id === 'prof') window.drawProfile();
  if (id === 'dep') window.drawTxs();
};

var slider = document.getElementById('top-grid');
var isDownSlider = false, sliderStartX = 0, sliderScrollLeft = 0, wasDragged = false;
slider.addEventListener('mousedown', function(e) { isDownSlider = true; wasDragged = false; sliderStartX = e.pageX - slider.offsetLeft; sliderScrollLeft = slider.scrollLeft; });
window.addEventListener('mouseup', function() { isDownSlider = false; });
slider.addEventListener('mousemove', function(e) { if (!isDownSlider) return; e.preventDefault(); var x = e.pageX - slider.offsetLeft; if (Math.abs(x - sliderStartX) > 6) wasDragged = true; slider.scrollLeft = sliderScrollLeft - (x - sliderStartX) * 1.4; });

var curTool = 'pen', curBg = '#141414', penSize = 5, ersSize = 20, zoom = 1, panX = 0, panY = 0;
var drawing = false, panning = false, panStartX = 0, panStartY = 0, startX = 0, startY = 0, snapshot = null, histStack = [];
var cv = document.getElementById('cv'), ctx = cv.getContext('2d');
cv.style.backgroundColor = curBg;

function applyTransform() { cv.style.transform = 'translate(' + panX + 'px, ' + panY + 'px) scale(' + zoom + ')'; }
window.toggleFullStudio = function() {
  var st = document.getElementById('studio-wrap'), sec = document.getElementById('art'), btn = document.getElementById('fs-btn');
  var isFull = st.classList.toggle('fullscreen'); sec.classList.toggle('no-anim', isFull);
  document.body.style.overflow = isFull ? 'hidden' : ''; btn.innerText = isFull ? 'Свернуть' : 'Весь экран';
};
function pushHist() { histStack.push({ img: ctx.getImageData(0, 0, cv.width, cv.height), bg: curBg }); if (histStack.length > 15) histStack.shift(); }
window.undo = function() { if (histStack.length === 0) return; var last = histStack.pop(); ctx.putImageData(last.img, 0, 0); curBg = last.bg; cv.style.backgroundColor = curBg; };
window.setTool = function(t) {
  curTool = t; drawing = false; panning = false;
  document.querySelectorAll('.t-grid .t-btn').forEach(function(b) { b.classList.remove('active'); });
  document.getElementById('m-' + t).classList.add('active'); cv.classList.toggle('hand-mode', t === 'hand');
  var sl = document.getElementById('sz');
  if (t === 'ers') { document.getElementById('sz-label').innerText = 'Ширина ластика'; sl.value = ersSize; document.getElementById('sz-v').innerText = ersSize; }
  else { document.getElementById('sz-label').innerText = 'Ширина кисти'; sl.value = penSize; document.getElementById('sz-v').innerText = penSize; }
};
window.updSize = function(val) { var v = parseInt(val); document.getElementById('sz-v').innerText = v; if (curTool === 'ers') ersSize = v; else penSize = v; };
window.setZoom = function(d) { zoom = Math.min(2.5, Math.max(0.5, +(zoom + d).toFixed(1))); applyTransform(); };
window.resetZoom = function() { zoom = 1; panX = 0; panY = 0; applyTransform(); };
window.clearAll = function() { pushHist(); ctx.clearRect(0, 0, cv.width, cv.height); };
window.setBg = function(c) { pushHist(); curBg = c; cv.style.backgroundColor = curBg; };

function doFill(sx, sy, hex) {
  var x0 = Math.floor(sx), y0 = Math.floor(sy), w = cv.width, h = cv.height;
  if (x0 < 0 || x0 >= w || y0 < 0 || y0 >= h) return;
  var imgData = ctx.getImageData(0, 0, w, h), d = imgData.data, p0 = (y0 * w + x0) * 4;
  var fr = parseInt(hex.slice(1, 3), 16), fg = parseInt(hex.slice(3, 5), 16), fb = parseInt(hex.slice(5, 7), 16);
  var orig = d.slice(p0, p0 + 4);
  var tr0 = orig.reduce(function(a, b, i) { return i === 0 ? b : a; }, 0), tg0 = orig.reduce(function(a, b, i) { return i === 1 ? b : a; }, 0);
  var tb0 = orig.reduce(function(a, b, i) { return i === 2 ? b : a; }, 0), ta0 = orig.reduce(function(a, b, i) { return i === 3 ? b : a; }, 0);
  if (tr0 === fr && tg0 === fg && tb0 === fb && ta0 === 255) return;
  var stack = new Array(); stack.push(x0 + y0 * w); var seen = new Uint8Array(w * h);
  while (stack.length > 0) {
    var pos = stack.pop(), cx = pos % w, cy = Math.floor(pos / w); if (seen.subarray(pos, pos + 1).join('') === '1') continue;
    var idx = pos * 4, px = d.subarray(idx, idx + 4);
    var r = px.reduce(function(a, b, i) { return i === 0 ? b : a; }, 0), g = px.reduce(function(a, b, i) { return i === 1 ? b : a; }, 0);
    var b = px.reduce(function(a, b, i) { return i === 2 ? b : a; }, 0), a = px.reduce(function(a, b, i) { return i === 3 ? b : a; }, 0);
    if (Math.abs(r - tr0) < 35 && Math.abs(g - tg0) < 35 && Math.abs(b - tb0) < 35 && Math.abs(a - ta0) < 50) {
      seen.fill(1, pos, pos + 1); d.fill(fr, idx, idx + 1); d.fill(fg, idx + 1, idx + 2); d.fill(fb, idx + 2, idx + 3); d.fill(255, idx + 3, idx + 4);
      if (cx > 0) stack.push(pos - 1); if (cx < w - 1) stack.push(pos + 1); if (cy > 0) stack.push(pos - w); if (cy < h - 1) stack.push(pos + w);
    }
  }
  ctx.putImageData(imgData, 0, 0);
}
function pt(e) { var r = cv.getBoundingClientRect(), touch = e.touches ? e.touches.item(0) : null; var cx = touch ? touch.clientX : e.clientX, cy = touch ? touch.clientY : e.clientY; return { x: (cx - r.left) * (cv.width / r.width), y: (cy - r.top) * (cv.height / r.height) }; }
cv.addEventListener('contextmenu', function(e) { e.preventDefault(); });
function down(e) {
  var touch = e.touches ? e.touches.item(0) : null, cx = touch ? touch.clientX : e.clientX, cy = touch ? touch.clientY : e.clientY;
  if (curTool === 'hand' || e.button === 2) { if (e.cancelable) e.preventDefault(); drawing = false; panning = true; panStartX = cx - panX; panStartY = cy - panY; return; }
  var p = pt(e); pushHist(); if (curTool === 'fill') { doFill(p.x, p.y, document.getElementById('col').value); return; }
  drawing = true; startX = p.x; startY = p.y; snapshot = ctx.getImageData(0, 0, cv.width, cv.height); ctx.beginPath(); ctx.moveTo(p.x, p.y); move(e);
}
function move(e) {
  var touch = e.touches ? e.touches.item(0) : null, cx = touch ? touch.clientX : e.clientX, cy = touch ? touch.clientY : e.clientY;
  if (curTool === 'hand' || panning) { if (panning) { if (e.cancelable) e.preventDefault(); panX = cx - panStartX; panY = cy - panStartY; applyTransform(); } return; }
  if (!drawing) return; if (e.cancelable) e.preventDefault();
  var p = pt(e), col = document.getElementById('col').value, bt = document.getElementById('b-type').value;
  if (curTool === 'ers') { ctx.globalCompositeOperation = 'destination-out'; ctx.lineCap = 'round'; ctx.lineWidth = ersSize; ctx.lineTo(p.x, p.y); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
  else if (curTool === 'pen') {
    ctx.strokeStyle = col; ctx.fillStyle = col;
    if (bt === 'spray') { for (var i = 0; i < 18; i++) { var ang = Math.random() * 6.28, rad = Math.random() * penSize * 1.5; ctx.fillRect(p.x + Math.cos(ang) * rad, p.y + Math.sin(ang) * rad, 1.5, 1.5); } }
    else if (bt === 'calligraphy') { ctx.lineCap = 'butt'; ctx.lineWidth = penSize; ctx.beginPath(); ctx.moveTo(startX - penSize/2, startY + penSize/2); ctx.lineTo(p.x + penSize/2, p.y - penSize/2); ctx.stroke(); startX = p.x; startY = p.y; }
    else { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = penSize; ctx.lineTo(p.x, p.y); ctx.stroke(); }
  } else {
    ctx.putImageData(snapshot, 0, 0); ctx.strokeStyle = col; ctx.lineWidth = penSize; ctx.beginPath();
    if (curTool === 'line') { ctx.moveTo(startX, startY); ctx.lineTo(p.x, p.y); } else if (curTool === 'rect') { ctx.strokeRect(startX, startY, p.x - startX, p.y - startY); } else if (curTool === 'circ') { ctx.arc(startX, startY, Math.hypot(p.x - startX, p.y - startY), 0, 6.28); }
    ctx.stroke();
  }
}
function up() { panning = false; if (drawing) { drawing = false; ctx.closePath(); } }
cv.addEventListener('mousedown', down); window.addEventListener('mousemove', move); window.addEventListener('mouseup', up);
cv.addEventListener('touchstart', down, { passive: false }); cv.addEventListener('touchmove', move, { passive: false }); window.addEventListener('touchend', up);
window.uploadAvatar = function(input) {
  var u = getCurUser(); if (!u) return;
  var file = input.files && input.files.item(0); if (!file) return;
  var reader = new FileReader();
  reader.onload = function(ev) {
    var img = new Image();
    img.onload = function() {
      var c = document.createElement('canvas'); c.width = 220; c.height = 220;
      c.getContext('2d').drawImage(img, 0, 0, 220, 220);
      u.avatar = c.toDataURL('image/jpeg', 0.82);
      document.getElementById('prof-ava-preview').src = u.avatar;
      window.saveState();
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
};

window.saveProfile = function() {
  var u = getCurUser(); if (!u) return;
  var n = document.getElementById('set-nick').value.trim().replace(/^@/, ''), p = document.getElementById('set-pass').value.trim(), b = document.getElementById('set-bio').value.trim();
  if (n.length < 2) return alert('Никнейм от 2 символов'); if (p.length < 4) return alert('Пароль от 4 символов');
  if (n !== u.nick) {
    if (accounts[n]) return alert('Никнейм занят');
    var oldTag = '@' + u.nick, newTag = '@' + n;
    items.forEach(function(x) { if (x.creator === oldTag) x.creator = newTag; if (x.owner === oldTag) x.owner = newTag; });
    delete accounts[u.nick]; u.nick = n; accounts[n] = u; currentNick = n;
  }
  u.pass = p; u.bio = b || 'Коллекционер AURELA'; window.saveState(); window.drawProfile(); alert('Профиль сохранён!');
};

window.drawProfile = function() {
  var u = getCurUser(); if (!u) return;
  document.getElementById('prof-ava-preview').src = u.avatar;
  document.getElementById('prof-disp-nick').innerHTML = '@' + u.nick + badgeHtml(u.isFounder);
  document.getElementById('founder-badge').style.display = u.isFounder ? 'inline-block' : 'none';
  document.getElementById('prof-disp-bio').innerText = u.bio;
  document.getElementById('set-nick').value = u.nick; document.getElementById('set-pass').value = u.pass; document.getElementById('set-bio').value = u.bio;

  var g = document.getElementById('inv-grid'); g.innerHTML = ''; var myTag = '@' + u.nick;
  var myList = items.filter(function(x) { return x.owner === myTag || x.creator === myTag; });
  document.getElementById('inv-count').innerText = myList.length;

  myList.forEach(function(x) {
    var d = document.createElement('div'); d.className = 'nft';
    var isOwner = x.owner === myTag;
    var showBtn = isOwner ? '<button type="button" class="buy" onclick="toggleShowcase(' + x.id + ')">' + (x.showcase ? '★ Витрина' : '☆ Скрыто') + '</button>' : '';
    var saleBtn = isOwner ? (x.onSale ? '<button type="button" class="buy danger" onclick="cancelSale(' + x.id + ')">Снять</button>' : '<button type="button" class="buy" onclick="putOnSale(' + x.id + ')">Продать</button>') : '<button type="button" class="buy" disabled>Продано</button>';
    var dlBtn = '<button type="button" class="buy" onclick="downloadArt(' + x.id + ')">PNG</button>';
    d.innerHTML = '<img src="' + x.img + '"><div class="nft-b"><div><span class="badge-1of1">1/1</span><div class="nft-title">' + x.title + '</div><div class="author-link" data-author="' + x.creator + '">Автор: ' + x.creator + badgeHtml(x.creatorFounder) + '</div><div class="nft-desc">' + (x.desc || '') + '</div></div><div class="nft-f"><span class="price">' + x.price + ' USDT</span><div style="display:flex;gap:4px;flex-wrap:wrap;">' + showBtn + saleBtn + dlBtn + '</div></div></div>';
    d.querySelector('.author-link').onclick = function() { window.openAuthorProfile(this.getAttribute('data-author')); }; g.appendChild(d);
  });
};

window.toggleShowcase = function(id) { var x = items.find(function(i) { return i.id === id; }); if (!x) return; x.showcase = !x.showcase; window.saveState(); window.drawProfile(); };
window.cancelSale = function(id) {
  var u = getCurUser(); if (!u) return;
  var x = items.find(function(i) { return i.id === id; }); if (!x || x.owner !== '@' + u.nick) return;
  x.onSale = false;
  if (!x.hist) x.hist = [];
  x.hist.push({ d: "30.11.2026", b: 'Снят с торгов @' + u.nick, p: x.price, r: "В инвентаре" });
  window.saveState(); window.drawProfile();
};
window.downloadArt = function(id) {
  var x = items.find(function(i) { return i.id === id; }); if (!x) return;
  var a = document.createElement('a'); a.href = x.img; a.download = x.title.replace(/\s+/g, '_') + '_1of1.png'; a.click();
};
window.exportBackup = function() {
  var data = JSON.stringify({ accounts: accounts, items: items });
  var a = document.createElement('a'); a.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(data);
  a.download = 'aurela_backup.json'; a.click();
};

window.openAuthorProfile = function(authorTag) {
  var raw = authorTag.replace('@', ''), acc = accounts[raw], isSite = authorTag === '@AURELA';
  document.getElementById('pub-nick').innerHTML = authorTag + badgeHtml(isSite || (acc && acc.isFounder));
  document.getElementById('pub-ava').src = acc ? acc.avatar : makeDefaultAva(raw.charAt(0));
  document.getElementById('pub-bio').innerText = isSite ? 'Официальный генезис-аккаунт галереи AURELA 1.0.' : (acc ? acc.bio : 'Участник галереи AURELA.');
  var g = document.getElementById('pub-showcase-grid'); g.innerHTML = '';
  items.filter(function(x) { return (x.creator === authorTag || x.owner === authorTag) && x.showcase !== false; }).forEach(function(x) {
    var d = document.createElement('div'); d.className = 'nft';
    d.innerHTML = '<img src="' + x.img + '"><div class="nft-b"><div><span class="badge-1of1">1/1</span><div class="nft-title">' + x.title + '</div><div class="nft-desc">' + (x.desc || '') + '</div></div><div class="nft-f"><span class="price">' + x.price + ' USDT</span><button type="button" class="buy" data-id="' + x.id + '">Лот</button></div></div>';
    d.querySelector('.buy').onclick = function() { window.closeModal('pub-prof-modal'); window.openMktStats(Number(this.getAttribute('data-id'))); }; g.appendChild(d);
  });
  document.getElementById('pub-prof-modal').classList.add('open');
};

window.updCryptoCalc = function() {
  var s = parseFloat(document.getElementById('dep-sum').value) || 0, net = document.getElementById('net').value;
  var fee = net === 'TON' ? 0.05 : (net === 'TRC' ? 1.0 : 3.5);
  var rub = Math.round((s + fee) * USDT_RUB_RATE).toLocaleString('ru-RU');
  document.getElementById('fiat-rate').innerText = 'К оплате: ' + rub + ' ₽ с учётом комиссии ' + fee + ' USDT (Курс: 1 USDT = ' + USDT_RUB_RATE + ' ₽)';
};
window.updAddr = function() { var v = document.getElementById('net').value, box = document.getElementById('w-addr'); box.innerText = v === 'TON' ? 'UQD4x8K9mP2vL7nR5wQ1zX8cV3bN6mK901234' : (v === 'TRC' ? 'TX9a8F7kLm2PqR5vWz8N1cVb4XyZ901234' : '0x71C7656EC7ab88b098defB751B7401B5f6d8'); window.updCryptoCalc(); };
window.processCryptoBuy = function() {
  var u = getCurUser(); if (!u) return window.openAuthModal();
  var s = parseFloat(document.getElementById('dep-sum').value); if (!s || s < 5) return alert('Минимум 5 USDT');
  var btn = document.getElementById('pay-btn'); btn.disabled = true; btn.innerText = 'Подтверждение транзакции...';
  setTimeout(function() {
    u.bal += s; var hash = '0x' + Math.random().toString(16).slice(2, 6) + '...' + Math.random().toString(16).slice(2, 6);
    u.txs.unshift({ id: hash, method: document.getElementById('net').value + ' Gateway', amount: '+' + s.toFixed(2) + ' USDT', status: 'Исполнено' });
    window.saveState(); window.drawTxs(); btn.disabled = false; btn.innerText = 'Оплатить и зачислить USDT';
    alert('Зачислено ' + s + ' USDT (TXID: ' + hash + ')');
  }, 700);
};
window.drawTxs = function() { var u = getCurUser(), tb = document.getElementById('tx-tbody'); tb.innerHTML = ''; if (!u || !u.txs.length) { tb.innerHTML = '<tr><td colspan="3" style="color:var(--muted)">Операций пока нет</td></tr>'; return; } u.txs.forEach(function(t) { tb.innerHTML += '<tr><td><div>' + t.id + '</div><div style="font-size:0.7rem;color:var(--muted)">' + t.method + '</div></td><td style="color:var(--gold);font-weight:700">' + t.amount + '</td><td style="color:var(--green)">' + t.status + '</td></tr>'; }); };
window.closeModal = function(id) { document.getElementById(id).classList.remove('open'); };
window.openMktStats = function(id) {
  var x = items.find(function(i) { return i.id === id; }); if (!x) return;
  document.getElementById('st-title').innerText = x.title; document.getElementById('st-author').innerHTML = 'Создатель: ' + x.creator + badgeHtml(x.creatorFounder) + ' • Владелец: ' + x.owner; document.getElementById('st-desc').innerText = x.desc || '';
  var tb = document.getElementById('st-tbody'); tb.innerHTML = ''; var hList = x.hist || [{ d: "30.11.2026", b: "Выпуск " + x.creator, p: x.price, r: "Старт 1/1" }];
  hList.forEach(function(h) { tb.innerHTML += '<tr><td>' + h.d + '</td><td>' + h.b + '</td><td style="color:var(--gold)">' + h.p + ' USDT</td><td style="color:var(--green)">' + h.r + '</td></tr>'; });
  document.getElementById('stats-modal').classList.add('open');
  var cc = document.getElementById('chart-cv'), cx = cc.getContext('2d'), maxP = Math.max(100, x.price * 1.3);
  cx.clearRect(0, 0, 460, 135); cx.strokeStyle = '#e5c158'; cx.lineWidth = 3; cx.beginPath();
  hList.forEach(function(h, idx) { var px = 50 + idx * 140, py = 110 - (h.p / maxP) * 80; if (idx === 0) cx.moveTo(px, py); else cx.lineTo(px, py); }); cx.stroke();
  hList.forEach(function(h, idx) { var px = 50 + idx * 140, py = 110 - (h.p / maxP) * 80; cx.fillStyle = '#ffe48f'; cx.beginPath(); cx.arc(px, py, 4, 0, 6.28); cx.fill(); cx.fillStyle = '#fff'; cx.fillText(h.p + ' USDT', px - 20, py - 10); });
};
window.drawHome = function() {
  var g = document.getElementById('top-grid'); g.innerHTML = '';
  items.slice(0, 6).forEach(function(b) {
    var d = document.createElement('div'); d.className = 'nft';
d.onclick = function(e) { if (!wasDragged && !e.target.classList.contains('author-link')) window.openMktStats(b.id); };
d.innerHTML = 'Genesis 1/1' + b.title + 'Автор: ' + b.creator + badgeHtml(b.creatorFounder) + '' + (b.desc || '') + '' + b.price + ' USDTИстория →';
d.querySelector('.author-link').onclick = function(ev) { ev.stopPropagation(); window.openAuthorProfile(this.getAttribute('data-author')); }; g.appendChild(d);
});
};
window.sell = function() {
var u = getCurUser(); if (!u) return window.openAuthModal();
var t = document.getElementById('title').value.trim(), desc = document.getElementById('art-desc').value.trim(), p = parseFloat(document.getElementById('price').value);
if (!t || !p || p <= 0) return alert('Укажите название и цену в USDT');
var tmp = document.createElement('canvas'); tmp.width = cv.width; tmp.height = cv.height; var tc = tmp.getContext('2d'); tc.fillStyle = curBg; tc.fillRect(0, 0, tmp.width, tmp.height); tc.drawImage(cv, 0, 0);
var me = '@' + u.nick;
items.unshift({ id: Date.now(), title: t, creator: me, creatorFounder: u.isFounder, owner: me, desc: desc || 'Авторская работа 1/1, созданная в AURELA.', price: p, onSale: true, showcase: true, img: tmp.toDataURL('image/png'), hist: [{ d: "30.11.2026", b: "Выпуск " + me, p: p, r: "Старт 1/1" }] });
window.saveState(); document.getElementById('title').value = ''; document.getElementById('art-desc').value = ''; ctx.clearRect(0, 0, cv.width, cv.height); histStack = [];
if (document.getElementById('studio-wrap').classList.contains('fullscreen')) window.toggleFullStudio(); window.go('mkt');
};
window.drawMkt = function() {
var g = document.getElementById('grid'); g.innerHTML = ''; var u = getCurUser(), myTag = u ? '@' + u.nick : '';
items.filter(function(x) { return x.onSale; }).forEach(function(x) {
var d = document.createElement('div'); d.className = 'nft'; var isMine = myTag && x.owner === myTag;
var actionBtn = isMine ? 'Снять' : 'Купить';
d.innerHTML = 'Edition 1/1' + x.title + 'Автор: ' + x.creator + badgeHtml(x.creatorFounder) + '' + (x.desc || '') + '' + x.price + ' USDTЛот' + actionBtn + '';
d.querySelector('.author-link').onclick = function() { window.openAuthorProfile(this.getAttribute('data-author')); }; g.appendChild(d);
});
};
window.buy = function(id) {
var u = getCurUser(); if (!u) return window.openAuthModal();
var x = items.find(function(i) { return i.id === id; }); if (!x || u.bal < x.price) return alert('Недостаточно USDT! Пополните баланс в Кошельке.');
var sellerRaw = x.owner.replace('@', '');
if (accounts[sellerRaw]) { accounts[sellerRaw].bal += x.price; accounts[sellerRaw].txs.unshift({ id: 'SALE #' + String(x.id).slice(-4), method: 'Продажа "' + x.title + '"', amount: '+' + x.price.toFixed(2) + ' USDT', status: 'Зачислено' }); }
u.bal -= x.price; x.onSale = false; x.owner = '@' + u.nick;
if (!x.hist) x.hist = []; x.hist.push({ d: "30.11.2026", b: 'Покупка @' + u.nick, p: x.price, r: "Сделка 1/1" });
u.txs.unshift({ id: 'BUY #' + String(x.id).slice(-4), method: 'Покупка "' + x.title + '"', amount: '-' + x.price.toFixed(2) + ' USDT', status: 'В коллекции' });
window.saveState(); window.drawMkt(); alert('Уникальный экземпляр 1/1 "' + x.title + '" куплен!');
};
window.putOnSale = function(id) {
var u = getCurUser(); if (!u) return;
var x = items.find(function(i) { return i.id === id; }); if (!x) return;
var np = prompt('Укажите новую цену продажи (USDT):', x.price); if (!np || parseFloat(np) <= 0) return;
var oldP = x.price; x.price = parseFloat(np); x.onSale = true;
if (!x.hist) x.hist = []; var diff = Math.round(((x.price - oldP) / oldP) * 100);
x.hist.push({ d: "30.11.2026", b: 'Лот от @' + u.nick, p: x.price, r: (diff >= 0 ? '+' : '') + diff + '%' });
window.saveState(); window.drawProfile();
};
window.saveState(); window.drawHome(); window.updCryptoCalc();