/*
 * script.js: hiệu ứng và tương tác của trang chủ (index.html)
 */

// Hàm tắt: lấy phần tử theo id
const $ = (id) => document.getElementById(id);
// Giữ giá trị v trong khoảng a đến b
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Gõ chữ từng ký tự (kiểu máy đánh chữ)
// ▸ el._t lưu bộ hẹn giờ để lần gõ mới hủy lần cũ
function typeText(el, text, speed = 14) {
  clearInterval(el._t);
  el.textContent = '';
  let i = 0;
  el._t = setInterval(() => {
    el.textContent = text.slice(0, ++i);
    if (i >= text.length) clearInterval(el._t);
  }, speed);
}

// ===== Menu điện thoại =====
// ▸ Bấm nút để mở menu; chọn một mục thì đóng lại
const burger = $('burger');
const menu = $('menu');
burger.addEventListener('click', () => menu.classList.toggle('open'));
menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => menu.classList.remove('open')));

// ===== Dây đỏ tiến độ cuộn trang =====
const prog = $('prog');
// ▸ Độ rộng dây = phần trăm trang đã cuộn
function onScroll() {
  const h = document.documentElement.scrollHeight - innerHeight;
  prog.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + '%';
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ===== Bìa hồ sơ: đèn pin, dấu đóng lại =====
const hero = $('hero');
// ▸ Lưu vị trí chuột vào biến CSS --mx, --my
hero.addEventListener('mousemove', (e) => {
  const r = hero.getBoundingClientRect();
  hero.style.setProperty('--mx', e.clientX - r.left + 'px');
  hero.style.setProperty('--my', e.clientY - r.top + 'px');
});

const stampTop = $('stampTop');
// ▸ Gỡ class rồi gắn lại để hiệu ứng chạy lại từ đầu
stampTop.addEventListener('click', () => {
  stampTop.classList.remove('hit');
  void stampTop.offsetWidth;
  stampTop.classList.add('hit');
});

// Vạch đen: chạm để đọc
document.querySelectorAll('.redact').forEach((el) => {
  el.addEventListener('click', () => el.classList.toggle('show'));
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') el.classList.toggle('show');
  });
});

// ===== Ngăn kéo hồ sơ =====
document.querySelectorAll('.drawer-head').forEach((btn) => {
  // ▸ Bấm đầu ngăn kéo: đóng / mở
  btn.addEventListener('click', () => {
    const drawer = btn.parentElement;
    const open = drawer.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  });
});

// ===== Hiện dần khi cuộn =====
// ▸ Phần tử ló ra 12% thì thêm class show, chỉ một lần
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('show');
        io.unobserve(e.target);
      }
    });
  },
  { threshold: 0.12 },
);
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// ===== Cửa sổ đọc tài liệu =====
const modal = $('modal');
let lastFocus = null;
// Mở tài liệu, chữ hiện kiểu máy đánh chữ
function openClue(item) {
  lastFocus = item;
  $('mTag').textContent = item.dataset.tag || '';
  modal.hidden = false;
  typeText($('mText'), item.dataset.clue || '', 16);
  $('mClose').focus();
}
// Đóng cửa sổ và trả con trỏ về thẻ vừa bấm
function closeClue() {
  modal.hidden = true;
  clearInterval($('mText')._t);
  if (lastFocus) lastFocus.focus();
}
$('mClose').addEventListener('click', closeClue);
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeClue();
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modal.hidden) closeClue();
});

// ===== Bảng chứng cứ: kéo thả, dây đỏ đi theo =====
const board = $('board');
const svg = $('string');
const items = [...board.querySelectorAll('.item')];
// Các cặp tài liệu nối với nhau bằng dây đỏ
const LINKS = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 0],
  [1, 6],
  [2, 5],
];
// ▸ "Máy tính" = màn hình rộng từ 901px
const isDesktop = () => matchMedia('(min-width:901px)').matches;
let boardReady = false;

// Vẽ dây đỏ nối các thẻ (chỉ trên máy tính)
function drawStrings() {
  if (!isDesktop()) {
    svg.innerHTML = '';
    return;
  }
  const W = board.clientWidth,
    H = board.clientHeight;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  // ▸ pt: điểm ghim của thẻ | sag: độ võng của dây
  const pt = (i) => [items[i].offsetLeft + items[i].offsetWidth / 2, items[i].offsetTop + 2];
  svg.innerHTML = LINKS.map(([a, b]) => {
    const [x1, y1] = pt(a),
      [x2, y2] = pt(b);
    const sag = Math.hypot(x2 - x1, y2 - y1) * 0.06 + 8;
    return `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag} ${x2} ${y2}"/>`;
  }).join('');
}

// Đặt vị trí thẻ theo tỉ lệ để không lệch khi đổi cỡ cửa sổ
function layoutBoard() {
  if (!isDesktop()) {
    // Điện thoại: trả về lưới, bỏ dây
    items.forEach((it) => {
      it.style.left = '';
      it.style.top = '';
      it.style.marginLeft = '';
    });
    boardReady = false;
    drawStrings();
    return;
  }
  const W = board.clientWidth,
    H = board.clientHeight;
  // ▸ fx, fy: vị trí thẻ tính theo tỉ lệ 0 → 1
  if (!boardReady) {
    // Đọc vị trí gốc (theo CSS) rồi lưu dạng tỉ lệ
    items.forEach((it) => {
      it.dataset.fx = it.offsetLeft / W;
      it.dataset.fy = it.offsetTop / H;
    });
    boardReady = true;
  }
  items.forEach((it) => {
    it.style.marginLeft = '0';
    it.style.left = clamp(it.dataset.fx * W, 0, W - it.offsetWidth) + 'px';
    it.style.top = clamp(it.dataset.fy * H, 0, H - it.offsetHeight) + 'px';
  });
  drawStrings();
}

// Kéo thả từng thẻ; bấm mà không kéo thì mở tài liệu
items.forEach((it) => {
  let sx,
    sy,
    ox,
    oy,
    down = false,
    moved = false;

  // ▸ Nhấn xuống: ghi vị trí chuột và thẻ
  it.addEventListener('pointerdown', (e) => {
    if (!isDesktop()) return;
    down = true;
    moved = false;
    sx = e.clientX;
    sy = e.clientY;
    ox = it.offsetLeft;
    oy = it.offsetTop;
    it.setPointerCapture(e.pointerId);
  });
  // ▸ Di chuyển quá 5px mới tính là kéo; thẻ không ra ngoài bảng
  it.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - sx,
      dy = e.clientY - sy;
    if (!moved && Math.hypot(dx, dy) < 5) return;
    if (!moved) {
      moved = true;
      it.classList.add('drag');
    }
    const W = board.clientWidth,
      H = board.clientHeight;
    const x = clamp(ox + dx, 0, W - it.offsetWidth);
    const y = clamp(oy + dy, 0, H - it.offsetHeight);
    it.style.left = x + 'px';
    it.style.top = y + 'px';
    it.dataset.fx = x / W;
    it.dataset.fy = y / H;
    drawStrings();
  });
  // ▸ Nhả ra: nếu không kéo thì mở tài liệu
  it.addEventListener('pointerup', () => {
    if (!down) return;
    down = false;
    it.classList.remove('drag');
    if (!moved) openClue(it);
  });
  it.addEventListener('pointercancel', () => {
    down = false;
    it.classList.remove('drag');
  });
  // Điện thoại (bố cục lưới): bấm để đọc
  it.addEventListener('click', () => {
    if (!isDesktop()) openClue(it);
  });
  it.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openClue(it);
    }
  });
});

addEventListener('resize', layoutBoard);
addEventListener('load', layoutBoard);
layoutBoard();

// ===== Đồng hồ đếm ngược =====
const pad = (n) => String(n).padStart(2, '0');
// Tính thời gian còn lại từ thuộc tính data-date
function tick() {
  document.querySelectorAll('.count').forEach((box) => {
    const left = new Date(box.dataset.date) - new Date();
    const b = box.querySelectorAll('b');
    if (left <= 0) {
      b.forEach((x) => (x.textContent = '00'));
      return;
    }
    // ▸ Đổi giây thành ngày, giờ, phút, giây
    const s = Math.floor(left / 1000);
    b[0].textContent = pad(Math.floor(s / 86400));
    b[1].textContent = pad(Math.floor((s % 86400) / 3600));
    b[2].textContent = pad(Math.floor((s % 3600) / 60));
    b[3].textContent = pad(s % 60);
  });
}
tick();
setInterval(tick, 1000);

// ===== Form đăng ký nhận tin (demo, chưa gửi đi đâu) =====
$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const email = $('email');
  const msg = $('msg');
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
  msg.className = 'msg ' + (ok ? 'ok' : 'err');
  msg.textContent = ok
    ? 'Đã ghi nhận. Chúng tôi sẽ báo khi có vụ án mới.'
    : 'Email chưa hợp lệ, bạn kiểm tra lại nhé.';
  if (ok) email.value = '';
});