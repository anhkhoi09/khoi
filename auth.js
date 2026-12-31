// LƯU Ý: đây là bản demo chạy hoàn toàn trên trình duyệt (localStorage).
// Muốn dùng thật cần máy chủ để lưu tài khoản và kiểm tra mật khẩu an toàn.


// ========================================================
//   HẰNG SỐ VÀ HÀM TIỆN ÍCH
// ========================================================
const USERS_KEY = 'hsm_users';
const SESSION_KEY = 'hsm_session';
const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ===== Menu điện thoại =====
const burger = $('burger'), menu = $('menu');
if (burger && menu) burger.addEventListener('click', () => menu.classList.toggle('open'));

// ===== Đã đăng nhập thì về trang chủ =====
function getSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY) || 'null'); }
  catch (e) { return null; }
}
if (getSession()) location.replace('index.html');

// ===== Hiệu ứng: đèn pin + thẻ nghiêng 3D + ánh holo =====
const root = document.documentElement;
const tilt = $('tilt');
document.addEventListener('mousemove', e => {
  root.style.setProperty('--sx', e.clientX + 'px');
  root.style.setProperty('--sy', e.clientY + 'px');
  if (tilt) {
    const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    tilt.style.setProperty('--ry', (x * 16) + 'deg');
    tilt.style.setProperty('--rx', (-y * 12) + 'deg');
    tilt.style.setProperty('--hx', (50 + x * 90) + '%');
  }
});

// ===== Dữ liệu =====
// ▸ Đọc / lưu danh sách tài khoản trong localStorage
function getUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || '{}'); } catch (e) { return {}; }
}
function saveUsers(u) { localStorage.setItem(USERS_KEY, JSON.stringify(u)); }

// ▸ Băm mật khẩu SHA-256 (có phương án dự phòng chỉ mã hóa Base64, không an toàn)
async function hash(s) {
  if (window.crypto && crypto.subtle) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('hsm:' + s));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  return 'x' + btoa(unescape(encodeURIComponent(s)));
}
// ▸ Kiểm tra định dạng email | tạo mã thẻ ngẫu nhiên
const validEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const randCode = () => 'DS-' + String(Math.floor(100000 + Math.random() * 900000));

// ===== Hiệu ứng phản hồi =====
// ▸ Rung khung khi có lỗi
const folder = document.querySelector('.auth-folder .folder-body');
function shake() {
  folder.classList.remove('shake'); void folder.offsetWidth; folder.classList.add('shake');
}
// ▸ Hiện thông báo dưới form
function say(text, ok) {
  const m = $('msg');
  m.className = 'msg ' + (ok ? 'ok' : 'err');
  m.textContent = text;
  if (!ok) shake();
  return false;
}
// ▸ Đóng dấu lớn giữa hồ sơ
function slam(text, ok) {
  const s = $('slam');
  s.textContent = text;
  s.className = 'slam ' + (ok ? 'ok' : 'bad');
  void s.offsetWidth;
  s.classList.add('go');
  if (!ok) setTimeout(() => { s.className = 'slam'; }, 1500);
}
// ▸ Đổi con dấu trên thẻ
function stampCard(text, ok) {
  const st = $('idStamp');
  st.textContent = text;
  st.classList.remove('ok'); void st.offsetWidth;
  if (ok) st.classList.add('ok');
}
// ▸ Khóa nút trong lúc đang xử lý
function busy(on) {
  const b = $('submitBtn');
  b.classList.toggle('busy', on);
  b.disabled = on;
}

// Ngày cấp thẻ
$('idDate').textContent = new Date().toLocaleDateString('vi-VN');

// Chữ cái đầu trong ảnh thẻ
function setInitials(name) {
  const el = $('idInit');
  const w = name.trim().split(/\s+/).filter(Boolean);
  if (!w.length) { el.textContent = ''; el.classList.remove('on'); return; }
  const t = w.length > 1 ? w[0][0] + w[w.length - 1][0] : w[0].slice(0, 2);
  el.textContent = t.toUpperCase();
  el.classList.add('on');
}

// Nút hiện / ẩn mật khẩu
document.querySelectorAll('.eye').forEach(btn => {
  btn.addEventListener('click', () => {
    const input = $(btn.dataset.target);
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.textContent = show ? 'ẨN' : 'HIỆN';
  });
});

// ===== Đăng ký =====

// ========================================================
//   (Chỉ chạy ở trang có form đăng ký)
// ========================================================
const reg = $('registerForm');
if (reg) {
  const code = randCode();
  $('idCode').textContent = code;

  // ▸ Gõ tên thì thẻ cập nhật theo
  $('name').addEventListener('input', e => {
    $('idName').textContent = e.target.value.trim() || '? ? ? ? ?';
    setInitials(e.target.value);
  });

  // ▸ Chấm điểm độ mạnh mật khẩu
  $('password').addEventListener('input', e => {
    const v = e.target.value;
    let score = 0;
    if (v.length >= 8) score++;
    if (/[a-z]/.test(v) && /[A-Z]/.test(v)) score++;
    if (/\d/.test(v)) score++;
    if (/[^A-Za-z0-9]/.test(v)) score++;
    if (v.length >= 12) score++;
    const pct = v ? Math.min(100, score * 22 + 10) : 0;
    const names = ['chưa nhập', 'rất yếu', 'yếu', 'khá', 'mạnh', 'rất mạnh'];
    $('bar').style.width = pct + '%';
    $('bar').style.background = score >= 4 ? '#1d6b2b' : score >= 3 ? '#c9a24b' : '#b3261e';
    $('strengthText').textContent = 'Độ mạnh mật khẩu: ' + (v ? names[score] : names[0]);
  });

  // ▸ Khi gửi form: kiểm tra → chống trùng email → lưu → về trang chủ
  reg.addEventListener('submit', async e => {
    e.preventDefault();
    const name = $('name').value.trim();
    const email = $('email').value.trim().toLowerCase();
    const pw = $('password').value;
    const pw2 = $('password2').value;

    if (name.length < 2) return say('Họ tên cần ít nhất 2 ký tự.');
    if (!validEmail(email)) return say('Email chưa hợp lệ, bạn kiểm tra lại nhé.');
    if (pw.length < 8 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return say('Mật khẩu cần ít nhất 8 ký tự, gồm cả chữ và số.');
    if (pw !== pw2) return say('Hai mật khẩu chưa khớp nhau.');
    if (!$('terms').checked) return say('Bạn cần đồng ý với điều khoản để tiếp tục.');

    const users = getUsers();
    if (users[email]) { slam('TRÙNG HỒ SƠ', false); return say('Email này đã có thẻ điều tra viên. Hãy đăng nhập.'); }

    busy(true);
    users[email] = { name, code, pass: await hash(pw) };
    saveUsers(users);
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ name, email, code }));

    stampCard('ĐÃ DUYỆT', true);
    slam('ĐÃ DUYỆT', true);
    say('Hồ sơ đã được duyệt. Đang chuyển về trang chủ…', true);
    await sleep(1700);
    location.href = 'index.html';
  });
}

// ===== Đăng nhập =====

// ========================================================
//   (Chỉ chạy ở trang có form đăng nhập)
// ========================================================
const log = $('loginForm');
if (log) {
  const scan = $('scan');

  // ▸ Khi gửi form: kiểm tra → quét (chờ 1,2 giây) → so mật khẩu
  log.addEventListener('submit', async e => {
    e.preventDefault();
    const email = $('email').value.trim().toLowerCase();
    const pw = $('password').value;

    if (!validEmail(email)) return say('Email chưa hợp lệ, bạn kiểm tra lại nhé.');
    if (!pw) return say('Bạn chưa nhập mật khẩu.');

    busy(true);
    $('msg').textContent = '';
    scan.classList.remove('fail', 'ok');
    scan.classList.add('scanning');
    $('msg').className = 'msg ok';
    $('msg').textContent = 'Đang quét vân tay và đối chiếu hồ sơ…';

    const [user, h] = await Promise.all([Promise.resolve(getUsers()[email]), hash(pw), sleep(1200)]);
    scan.classList.remove('scanning');

    // ▸ Sai: báo lỗi và đóng dấu "TỪ CHỐI"
    if (!user || user.pass !== h) {
      scan.classList.add('fail');
      setTimeout(() => scan.classList.remove('fail'), 1600);
      stampCard('TỪ CHỐI', false);
      slam('TỪ CHỐI', false);
      busy(false);
      return say('Email hoặc mật khẩu chưa đúng.');
    }

    // ▸ Đúng: lưu phiên (ghi nhớ → localStorage, không → sessionStorage)
    const session = JSON.stringify({ name: user.name, email, code: user.code });
    (($('remember').checked) ? localStorage : sessionStorage).setItem(SESSION_KEY, session);

    scan.classList.add('ok');
    $('idName').textContent = user.name;
    $('idCode').textContent = user.code;
    setInitials(user.name);
    stampCard('ĐÃ XÁC MINH', true);
    slam('ĐÃ XÁC MINH', true);
    say('Xác minh thành công. Đang chuyển về trang chủ…', true);
    await sleep(1700);
    location.href = 'index.html';
  });
}