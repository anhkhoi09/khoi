// Bấm vào khung ảnh nhỏ của một người thì hiện khung ảnh lớn.
// File tự chứa: chỉ cần thêm <script src="khung.js"></script> ngay trước </body>.

// ========================================================
//   HÀM TỰ CHẠY: tránh trùng tên biến với file khác
// ========================================================
(() => {
  // ▸ Nếu file bị nạp 2 lần thì dừng
  if (window.__khungLon) return;
  window.__khungLon = true;


  // ========================================================
  //   CSS của khung phóng to, tự chèn vào trang
  // ========================================================
  const css = document.createElement('style');
  css.textContent = `
#khungLon{position:fixed;inset:0;z-index:2147483647;display:none;place-items:center;padding:20px;background:rgba(20,12,4,.88);cursor:pointer}
#khungLon.show{display:grid}
#khungLon figure{width:min(324px,100%,62vh);margin:0;padding:16px 13px 12px;background:#fff;color:#2a1f10;box-shadow:0 12px 28px rgba(0,0,0,.6);transform:rotate(-.6deg)}
#khungLon img{display:block;width:100%;height:auto;aspect-ratio:298/395;object-fit:cover;object-position:top;background:#e9e7e2}
#khungLon figcaption{margin-top:14px;text-align:left;font:700 13px/1.4 'IBM Plex Mono','Courier Prime',monospace}
#khungLon [hidden]{display:none}
#khungLon button{position:absolute;top:8px;right:16px;width:44px;height:44px;border:0;cursor:pointer;background:#3a322a;color:#fff;font-size:20px}`;
  document.head.appendChild(css);


  // ========================================================
  //   Tạo khung phóng to; bấm vào hoặc nhấn Esc để đóng
  // ========================================================
  const khung = document.createElement('div');
  khung.id = 'khungLon';
  khung.innerHTML = '<button type="button" aria-label="Đóng">✕</button><figure><img alt=""><div class="thay" hidden></div><figcaption></figcaption></figure>';
  document.body.appendChild(khung);
  const dong = () => khung.classList.remove('show');
  khung.addEventListener('click', dong);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') dong(); });

  // Thẻ chỉ có chữ cái (class "card suspect"): gắn ảnh và đổi sang kiểu ảnh ghim nhỏ

  // ========================================================
  //   THẺ NGHI PHẠM: thêm ảnh vào các thẻ .card.suspect
  // ========================================================
  css.textContent += `
.card.khung-the{width:92px;padding:6px 6px 20px;background:#e6e2cc}
.card.khung-the .tag,.card.khung-the .role{display:none}
.card.khung-the .photo{position:relative;overflow:hidden;height:100px;border:0;filter:none}
.card.khung-the .photo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top}
.card.khung-the .name{position:absolute;left:-14px;right:-14px;top:calc(100% + 6px);margin:0;padding:2px 6px;text-align:left;font:700 11px/16px 'Courier Prime',monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:#f7ecd2;box-shadow:0 3px 6px rgba(30,15,5,.5)}`;
  document.querySelectorAll('.card.suspect').forEach((card) => {
    const o = card.querySelector('.photo'), nhan = card.querySelector('.name');
    if (!o || !nhan || o.querySelector('img') || typeof NHAN_VAT === 'undefined') return;
    const n = NHAN_VAT.find((x) => x.ten === nhan.textContent);
    if (!n) return;
    const img = new Image();
    img.alt = n.ten;
    img.draggable = false;
    img.onload = () => {
      card.classList.add('khung-the');
      nhan.textContent = nhan.title = [n.ten, n.vaiTro, n.tuoi && n.tuoi + ' tuổi'].filter(Boolean).join(' · ');
    };
    img.onerror = () => img.remove(); // thiếu file ảnh thì giữ thẻ cũ
    img.src = n.anh || (/\bLan$/.test(n.ten) ? 'chi-lan.jpg' : n.id + '.jpg');
    o.appendChild(img);
  });

  // Địa chỉ ảnh của một phần tử (thẻ <img> hoặc ảnh nền)

  // ========================================================
  //   CÁC HÀM HỖ TRỢ
  // ========================================================
  const anhCua = (el) => el.tagName === 'IMG'
    ? el.currentSrc || el.src
    : (getComputedStyle(el).backgroundImage.match(/^url\("(.+)"\)$/) || [])[1];

  // Từ chỗ bấm, đi ngược lên tìm khung nhỏ có đúng 1 ảnh và có chữ tên
  // ▸ Tối đa đi lên 6 cấp; bỏ qua khung quá lớn
  function timThe(el) {
    for (let i = 0; el && el !== document.body && i < 6; i++, el = el.parentElement) {
      const r = el.getBoundingClientRect();
      if (r.width > 260 || r.height > 340) return null;
      const anh = [el, ...el.querySelectorAll('*')].filter(anhCua);
      if (anh.length > 1) return null;
      if (anh.length === 1 && el.textContent.trim().length > 1) return { the: el, src: anhCua(anh[0]) };
    }
    return null;
  }

  // Ghép các mẩu chữ trong khung: tên · vai trò · tuổi
  // ▸ Bỏ qua mã dạng VC-số; nếu là nhân vật thì lấy thông tin từ NHAN_VAT
  function dongChu(the) {
    const manh = [];
    const w = document.createTreeWalker(the, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      const s = w.currentNode.textContent.trim();
      if (s && !/^VC-\d+$/.test(s)) manh.push(s);
    }
    const ds = typeof NHAN_VAT === 'undefined' ? [] : NHAN_VAT;
    const n = ds.find((x) => manh.some((s) => s === x.ten || s.startsWith(x.ten + ' ·')));
    const chu = manh.join(' · ');
    if (!n) return chu;
    return [n.ten, n.vaiTro, n.tuoi && n.tuoi + ' tuổi'].filter(Boolean).join(' · ');
  }

  // Bắt sự kiện ở tầng ngoài cùng để không bị code kéo thả chặn mất

  // ========================================================
  //   XỬ LÝ BẤM CHUỘT: ghi vị trí lúc nhấn xuống
  // ========================================================
  let batDau = null;
  addEventListener('pointerdown', (e) => {
    const r = e.target.getBoundingClientRect();
    const laDinhGhim = r.width < 28 && r.height < 28 && !e.target.textContent.trim();
    // Thẻ ảnh biên bản (.imgcard) và cửa sổ phóng to #anhLon do play.js tự xử lý, khung.js bỏ qua
    const taTuXuLy = e.target.closest('.imgcard, #anhLon');
    batDau = e.button === 0 && !laDinhGhim && !khung.contains(e.target) && !taTuXuLy
      ? { x: e.clientX, y: e.clientY, el: e.target } : null;
  }, true);
  // ▸ Lúc nhả: nếu di chuyển quá 5px thì coi là kéo, không mở
  addEventListener('pointerup', (e) => {
    const b = batDau;
    batDau = null;
    if (!b || Math.hypot(e.clientX - b.x, e.clientY - b.y) > 5) return; // đang kéo thẻ
    // Thẻ nhân vật của game luôn mở được, kể cả khi chưa có ảnh
    const card = b.el.closest('.card.suspect');
    const kq = card ? { the: card, src: card.querySelector('.photo img')?.src } : timThe(b.el);
    if (!kq) return;
    // ▸ Có ảnh thì hiện ảnh, không có thì hiện ô màu thay thế
    const anhLon = khung.querySelector('img'), oChu = khung.querySelector('.thay');
    anhLon.hidden = !kq.src;
    oChu.hidden = !!kq.src;
    if (kq.src) anhLon.src = kq.src;
    else {
      const o = kq.the.querySelector('.photo');
      oChu.textContent = o ? o.textContent.trim() : '';
      oChu.style.background = o ? getComputedStyle(o).backgroundColor : '#777';
    }
    khung.querySelector('figcaption').textContent = dongChu(kq.the);
    setTimeout(() => khung.classList.add('show'), 0);
  }, true);
})();