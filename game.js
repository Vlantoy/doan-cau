// ===== Đoán Câu Tiếng Việt =====
const LS_KEY = 'doancau_sentences';
let sentences = [];      // [{id, text}]
let defaultData = [];    // dữ liệu gốc từ sentences.json (để reset)

// ----- Tải dữ liệu -----
const LS_VER = 'doancau_ver';
const DATA_VERSION = 3; // tăng khi sentences.json đổi -> client tự nạp lại

async function loadData() {
  try {
    const res = await fetch('sentences.json');
    defaultData = await res.json();
  } catch (e) {
    defaultData = [];
  }
  const saved = localStorage.getItem(LS_KEY);
  const savedVer = parseInt(localStorage.getItem(LS_VER) || '0', 10);
  let cached = null;
  if (saved) {
    try { cached = JSON.parse(saved); } catch (e) { cached = null; }
  }
  if (Array.isArray(cached) && cached.length > 0 && savedVer >= DATA_VERSION) {
    sentences = cached;
  } else {
    sentences = defaultData.slice();
    localStorage.setItem(LS_VER, String(DATA_VERSION));
    persist();
  }
}
function persist() {
  localStorage.setItem(LS_KEY, JSON.stringify(sentences));
}
function nextId() {
  return sentences.reduce((m, s) => Math.max(m, s.id), 0) + 1;
}

// ----- Kiểm tra câu hợp lệ: < 10 từ, chỉ tiếng Việt -----
const VN_RE = /^[a-zA-ZÀ-ỹà-ỹĂăÂâĐđÊêÔôƠơƯư\s]+$/;
function isValidSentence(text) {
  const t = (text || '').trim();
  if (!t) return false;
  const words = t.split(/\s+/);
  if (words.length === 0 || words.length >= 10) return false;
  return VN_RE.test(t);
}

// ----- Tiện ích màn hình -----
const screens = ['home', 'game', 'win', 'admin'];
function show(id) {
  screens.forEach(s => {
    document.getElementById(s).hidden = (s !== id);
  });
  document.querySelector('.app').classList.toggle('playing', id === 'game');
}
const $ = id => document.getElementById(id);

// ----- Trạng thái ván chơi -----
let current = null;     // câu đang chơi {id, text}
let words = [];         // mảng từ
let wordIdx = 0;        // chỉ số từ hiện tại
let poolChars = []; // mớ ký tự chung của cả câu (gỡ dần khi đoán đúng từ)
let wrongGuesses = []; // các lần đoán sai của TỪ đang đoán (xoá khi đoán đúng từ đó)
let timerId = null;
let startTime = 0;

// Fisher-Yates: trộn ngẫu nhiên một mảng ký tự (tại chỗ), trả về chính mảng đó
function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

let difficulty = 'easy'; // 'easy' (<=4 tu), 'medium' (5-8), 'hard' (dung 9)

function wordCount(text) {
  return text.trim().split(/\s+/).length;
}

function filteredSentences() {
  return sentences.filter(s => {
    const n = wordCount(s.text);
    if (difficulty === 'easy') return n <= 4;
    if (difficulty === 'medium') return n >= 5 && n <= 8;
    return n === 9; // hard: dung 9 tu
  });
}

function startGame() {
  if (sentences.length === 0) {
    alert('Chưa có câu nào trong cơ sở dữ liệu!');
    return;
  }
  const pool = filteredSentences();
  if (pool.length === 0) {
    alert('Không có câu nào ở độ khó này. Hãy chọn độ khó khác hoặc thêm câu trong admin.');
    return;
  }
  current = pool[Math.floor(Math.random() * pool.length)];
  words = current.text.trim().split(/\s+/);
  wordIdx = 0;
  wrongGuesses = [];
  // gom TẤT CẢ ký tự của cả câu (bỏ dấu cách) vào một mớ chung rồi trộn ngẫu nhiên
  poolChars = shuffleArray([...current.text.replace(/\s+/g, '')]);
  show('game');
  startTimer();
  renderWord();
  renderSolved();
  renderWrong();
  $('feedback').textContent = '';
  $('feedback').className = 'feedback';
  $('guessInput').value = '';
  $('guessInput').focus();
}

function renderWord() {
  // hiển thị mớ ký tự chung của cả câu (ký tự của từ đã đoán đúng đã bị gỡ khỏi pool)
  const wrap = $('scramble');
  wrap.innerHTML = '';
  poolChars.forEach(ch => {
    const el = document.createElement('div');
    el.className = 'ch';
    el.textContent = ch;
    wrap.appendChild(el);
  });
}

// hiển thị các từ ĐÃ giải, cuốn chiếu từ trái sang phải
function renderSolved() {
  const wrap = $('solved');
  wrap.innerHTML = '';
  for (let i = 0; i < wordIdx; i++) {
    const span = document.createElement('span');
    span.className = 'solved-word';
    span.textContent = words[i];
    wrap.appendChild(span);
  }
}

// hiển thị các lần đoán SAI của từ đang đoán (xoá khi qua từ mới)
function renderWrong() {
  const wrap = $('wrongList');
  wrap.innerHTML = '';
  if (wrongGuesses.length === 0) return;
  const label = document.createElement('span');
  label.className = 'wrong-label';
  label.textContent = 'Đã đoán sai: ';
  wrap.appendChild(label);
  wrongGuesses.forEach(g => {
    const span = document.createElement('span');
    span.className = 'wrong-word';
    span.textContent = g;
    wrap.appendChild(span);
  });
}

function startTimer() {
  startTime = Date.now();
  if (timerId) clearInterval(timerId);
  timerId = setInterval(updateTimer, 250);
  updateTimer();
}
function updateTimer() {
  const sec = Math.floor((Date.now() - startTime) / 1000);
  const mm = String(Math.floor(sec / 60)).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');
  $('timer').textContent = mm + ':' + ss;
}
function stopTimer() {
  if (timerId) { clearInterval(timerId); timerId = null; }
}
function elapsedStr() {
  return $('timer').textContent;
}

// chuẩn hoá để so sánh (không phân biệt hoa/thường)
function norm(s) { return (s || '').trim().toLowerCase(); }

function submitGuess(e) {
  e.preventDefault();
  const guess = $('guessInput').value;
  const fb = $('feedback');
  if (norm(guess) === norm(words[wordIdx])) {
    // gỡ đúng từng ký tự của từ vừa đoán ra khỏi mớ chung (multiset removal)
    for (const ch of words[wordIdx]) {
      const idx = poolChars.indexOf(ch);
      if (idx !== -1) poolChars.splice(idx, 1);
    }
    wordIdx++;
    wrongGuesses = []; // qua từ mới, xoá danh sách đoán sai
    $('guessInput').value = '';
    if (wordIdx >= words.length) {
      renderSolved();
      winGame();
      return;
    }
    fb.textContent = '✓ Đúng! Sang từ tiếp theo.';
    fb.className = 'feedback ok';
    renderWord();
    renderSolved();
    renderWrong();
  } else {
    // sai thì KHÔNG qua từ; ghi lại lần đoán sai để hiện ra dưới
    const g = guess.trim();
    if (g && !wrongGuesses.some(w => norm(w) === norm(g))) {
      wrongGuesses.push(g);
      renderWrong();
    }
    fb.textContent = '✗ Sai rồi, thử lại từ này!';
    fb.className = 'feedback bad';
    $('guessInput').select();
  }
}

function winGame() {
  stopTimer();
  $('winSentence').textContent = current.text;
  $('winTime').textContent = elapsedStr();
  show('win');
}

// ===== ADMIN =====
function openAdmin() {
  $('adminBadge').hidden = false;
  stopTimer();
  show('admin');
  renderAdmin();
}
function renderAdmin(filter) {
  const q = norm(filter || $('adminSearch').value);
  const list = $('adminList');
  list.innerHTML = '';
  $('adminCount').textContent = sentences.length;
  const matched = sentences.filter(s => norm(s.text).includes(q)).slice(0, 100);
  matched.forEach(s => {
    const row = document.createElement('div');
    row.className = 'admin-item';
    row.innerHTML =
      '<span class="id">#' + s.id + '</span>' +
      '<input type="text" value="">' +
      '<button class="save">Lưu</button>' +
      '<button class="del">Xoá</button>';
    const input = row.querySelector('input');
    input.value = s.text;
    row.querySelector('.save').onclick = () => {
      const v = input.value.trim();
      if (!isValidSentence(v)) {
        input.classList.add('invalid');
        alert('Câu không hợp lệ: phải dưới 10 từ và chỉ chứa tiếng Việt (không dấu câu, không tiếng nước ngoài).');
        return;
      }
      input.classList.remove('invalid');
      s.text = v;
      persist();
      flash(row.querySelector('.save'), 'Đã lưu');
    };
    row.querySelector('.del').onclick = () => {
      if (!confirm('Xoá câu #' + s.id + '?')) return;
      sentences = sentences.filter(x => x.id !== s.id);
      persist();
      renderAdmin();
    };
    list.appendChild(row);
  });
}
function flash(btn, txt) {
  const old = btn.textContent;
  btn.textContent = txt;
  setTimeout(() => { btn.textContent = old; }, 900);
}
function addSentence() {
  const text = prompt('Nhập câu mới (dưới 10 từ, chỉ tiếng Việt):');
  if (text == null) return;
  const v = text.trim();
  if (!isValidSentence(v)) {
    alert('Câu không hợp lệ: phải dưới 10 từ và chỉ chứa tiếng Việt.');
    return;
  }
  sentences.unshift({ id: nextId(), text: v });
  persist();
  $('adminSearch').value = '';
  renderAdmin();
}
function resetData() {
  if (!confirm('Khôi phục toàn bộ dữ liệu gốc? Mọi thay đổi sẽ mất.')) return;
  sentences = defaultData.slice();
  persist();
  renderAdmin();
}

// ===== Bộ gõ bí mật 'toandz' =====
let keyBuffer = '';
document.addEventListener('keydown', (e) => {
  if (e.key.length !== 1) return;
  // bỏ qua khi đang gõ trong ô input (trừ khi muốn gõ ở mọi nơi)
  keyBuffer = (keyBuffer + e.key.toLowerCase()).slice(-6);
  if (keyBuffer === 'toandz') {
    keyBuffer = '';
    openAdmin();
  }
});

// ===== Gắn sự kiện =====
function bind() {
  $('btnStart').onclick = startGame;
  $('btnQuit').onclick = () => { stopTimer(); show('home'); };
  $('guessForm').onsubmit = submitGuess;
  $('btnPlayAgain').onclick = startGame;
  $('btnHome').onclick = () => show('home');
  $('btnAdd').onclick = addSentence;
  $('btnReset').onclick = resetData;
  $('btnExitAdmin').onclick = () => { $('adminBadge').hidden = true; show('home'); };
  $('adminSearch').oninput = () => renderAdmin();
  document.querySelectorAll('.diff-btn').forEach(btn => {
    btn.onclick = () => {
      difficulty = btn.dataset.diff;
      document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    };
  });
}

(async function init() {
  bind();
  await loadData();
  show('home');
})();
