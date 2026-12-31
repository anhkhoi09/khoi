/*
 * play.js: toàn bộ luật chơi của trang điều tra
 * Dữ liệu vụ án (HO_SO, NHAN_VAT, CHANG) nằm trong data.js
 */

// ===== Trạng thái của trò chơi =====
// ▸ Toàn bộ tiến trình chỉ nằm trong bộ nhớ: tải lại trang là chơi lại
const game = {
  daXem: [], // chỉ số các hồ sơ đã mở
  manhMoi: [], // id các manh mối đã nhặt
  goiY: [], // các gợi ý đã mở
  diem: 1000,
  chang: 0, // chặng hiện tại (0, 1, 2)
  dayNoi: [], // các dây đỏ, dạng "idA|idB"
  theDangChon: null, // đinh ghim đầu tiên đang được chọn để nối dây
};
const the = {}; // các thẻ trên bàn án: the[id] = { x, y, el }
// Biến tạm: tài liệu đang mở, số thứ tự vật chứng/ghi chú, đáp án đang chọn, lớp trên cùng (z-index)
let hoSoDangMo = 0,
  taiLieuDangMo = 0;
let demVatChung = 0,
  dapAnChon = null,
  demGhiChu = 0,
  zTop = 10;

// Phần tử đã bị gỡ khỏi trang (cột phải) trả về thẻ rỗng để code cũ không lỗi
const $ = (s) => document.querySelector(s) || document.createElement('div');
const board = $('#board');
const strings = $('#strings');

// ===== Tiện ích =====
// Hiện thông báo nhỏ trong 2 giây
function thongBao(chu) {
  const t = $('#toast');
  t.textContent = chu;
  t.style.display = 'block';
  clearTimeout(thongBao.hen);
  thongBao.hen = setTimeout(() => (t.style.display = 'none'), 2000);
}

// Cập nhật số hồ sơ đã xem và điểm (statClue, btnHint đã bỏ khỏi trang)
function capNhatThongKe() {
  $('#statSeen').textContent = game.daXem.length + '/' + HO_SO.length;
  $('#statClue').textContent = game.manhMoi.length;
  $('#statScore').textContent = game.diem;
  $('#btnHint').disabled = game.goiY.length >= 1;
}

// ===== Bàn án: tạo thẻ và kéo thả =====
// Tạo một thẻ trên bảng. loai: suspect | doc | note
// ▸ x, y: vị trí | mau: màu nền chữ cái | banAnh: ảnh tài liệu (nếu có)
function taoThe(id, loai, x, y, ten, vaiTro, mau, banAnh) {
  const el = document.createElement('div');
  el.className = 'card ' + loai;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  // Thẻ ảnh biên bản: có banAnh thì hiện ảnh chụp bản gốc thay cho chữ
  const anh = banAnh
    ? `<img class="thumb" src="${banAnh}" alt="${ten}" draggable="false">`
    : loai.includes('suspect')
      ? `<div class="photo" style="background:hsl(${mau},18%,32%)">${ten.split(' ').pop()[0]}</div>`
      : '';
  const nhan = loai.includes('note')
    ? ''
    : `<span class="tag">VC-${String(++demVatChung).padStart(2, '0')}</span>`;
  // ▸ Ghép đinh ghim, số hiệu VC, ảnh, tên, vai trò
  el.innerHTML =
    `<div class="pin"></div>${nhan}${anh}<div class="name">${ten}</div>` +
    (vaiTro ? `<div class="role">${vaiTro}</div>` : '');
  board.appendChild(el);
  the[id] = { x, y, el };

  // Bấm vào đinh ghim để nối dây
  el.querySelector('.pin').addEventListener('click', (e) => {
    e.stopPropagation();
    chonDinh(id, e.target);
  });
  el.querySelector('.pin').addEventListener('pointerdown', (e) => e.stopPropagation());

  // Kéo thẻ
  let daKeo = false; // phân biệt "bấm" với "kéo" để bấm thẻ ảnh thì phóng to
  // ▸ batDauX/Y: khoảng cách từ chuột đến góc thẻ
  el.addEventListener('pointerdown', (e) => {
    if (e.target.classList.contains('pin')) return;
    el.setPointerCapture(e.pointerId);
    el.style.zIndex = ++zTop;
    daKeo = false;
    const batDauX = e.clientX - the[id].x;
    const batDauY = e.clientY - the[id].y;
    const goc = { x: e.clientX, y: e.clientY };
    function dichChuyen(ev) {
      if (Math.hypot(ev.clientX - goc.x, ev.clientY - goc.y) > 5) daKeo = true;
      the[id].x = ev.clientX - batDauX;
      the[id].y = ev.clientY - batDauY;
      el.style.left = the[id].x + 'px';
      el.style.top = the[id].y + 'px';
      veDay();
    }
    function tha() {
      el.removeEventListener('pointermove', dichChuyen);
      el.removeEventListener('pointerup', tha);
    }
    el.addEventListener('pointermove', dichChuyen);
    el.addEventListener('pointerup', tha);
  });

  // Thẻ ảnh: bấm (không kéo) để phóng to
  if (banAnh) {
    // Không tải được ảnh (sai tên hoặc sai thư mục) thì báo rõ thay vì chỉ hiện chữ mô tả
    el.querySelector('.thumb').addEventListener('error', () =>
      thongBao('Không tìm thấy ảnh "' + banAnh + '". Hãy đặt ảnh cùng thư mục với play.html.'),
    );
    el.tabIndex = 0;
    el.setAttribute('aria-label', ten + ' – bấm để phóng to');
    el.addEventListener('click', (e) => {
      if (e.target.classList.contains('pin') || daKeo) return;
      moAnh(banAnh, ten);
    });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        moAnh(banAnh, ten);
      }
    });
  }

  // Ghi chú: bấm đúp để sửa chữ
  if (loai.includes('note')) {
    const ten = el.querySelector('.name');
    el.addEventListener('dblclick', () => {
      ten.contentEditable = 'true';
      ten.focus();
    });
    ten.addEventListener('blur', () => (ten.contentEditable = 'false'));
  }
}

// Bấm đinh thứ nhất rồi đinh thứ hai để nối hoặc gỡ dây
function chonDinh(id, pinEl) {
  if (!game.theDangChon) {
    game.theDangChon = id;
    pinEl.classList.add('selected');
    return;
  }
  document.querySelectorAll('.pin.selected').forEach((p) => p.classList.remove('selected'));
  const truoc = game.theDangChon;
  game.theDangChon = null;
  if (truoc === id) return;
  // ▸ Sắp xếp 2 id để A-B và B-A là cùng một dây
  const key = [truoc, id].sort().join('|');
  // Nối rồi bấm lại thì bỏ dây
  game.dayNoi = game.dayNoi.includes(key) ? game.dayNoi.filter((k) => k !== key) : [...game.dayNoi, key];
  veDay();
}

// Vẽ lại toàn bộ dây đỏ (gọi mỗi khi kéo thẻ)
function veDay() {
  strings.innerHTML = game.dayNoi
    .map((key) => {
      const [a, b] = key.split('|');
      const x1 = the[a].x + the[a].el.offsetWidth / 2,
        y1 = the[a].y;
      const x2 = the[b].x + the[b].el.offsetWidth / 2,
        y2 = the[b].y;
      const cong = Math.max(y1, y2) + 30 + Math.abs(x1 - x2) * 0.1; // cho dây chùng xuống
      const d = `M${x1} ${y1} Q${(x1 + x2) / 2} ${cong} ${x2} ${y2}`;
      // path thứ 2 trong suốt và dày để dễ bấm cắt dây
      return `<path d="${d}"/><path d="${d}" data-key="${key}" style="stroke:transparent;stroke-width:18;pointer-events:stroke;cursor:pointer"/>`;
    })
    .join('');
}

// Bấm vào dây để cắt
strings.addEventListener('click', (e) => {
  const key = e.target.dataset.key;
  if (!key) return;
  game.dayNoi = game.dayNoi.filter((k) => k !== key);
  veDay();
  thongBao('Đã cắt dây');
});

// Chọn vị trí ngẫu nhiên cho thẻ mới
function viTriNgauNhien() {
  return {
    x: 100 + Math.random() * (board.clientWidth - 320),
    y: 120 + Math.random() * (board.clientHeight - 380),
  };
}

// Dán một tờ ghi chú vàng lên bảng
function danGhiChu(chu) {
  const p = viTriNgauNhien();
  taoThe('n' + ++demGhiChu, 'note', p.x, p.y, chu, '');
  thongBao('Đã dán lên bàn. Bấm đúp để sửa chữ.');
}

// ===== Thanh tiến độ các chặng =====
function veChang(xong) {
  $('#stepper').innerHTML = CHANG.map((_, i) => {
    const tt = xong || i < game.chang ? 'done' : i === game.chang ? 'now' : '';
    return `<li class="${tt}"><i></i>Chặng ${i + 1}</li>`;
  }).join('');
}

// ===== Tủ hồ sơ =====
function veTuHoSo() {
  $('#folders').innerHTML = HO_SO.map((h, i) => {
    const daXem = game.daXem.includes(i);
    return `<div class="folder ${daXem ? 'opened' : 'sealed'}" data-i="${i}">
      <small>${h.ma}</small><strong>${h.ten}</strong><small>${h.taiLieu.length} tài liệu</small></div>`;
  }).join('');
}

// ▸ Bấm hồ sơ thì mở
$('#folders').addEventListener('click', (e) => {
  const f = e.target.closest('.folder');
  if (f) moHoSo(Number(f.dataset.i));
});

// Ghim thẻ ảnh biên bản của tài liệu (i, j) lên bàn án. Trả về true nếu vừa ghim mới.
// Lưu ý: hàm ghimAnh và moHoSo bên dưới bị xem-anh.js ghi đè
function ghimAnh(i, j) {
  const id = 'doc' + i + '-' + j;
  if (the[id]) {
    the[id].el.style.zIndex = ++zTop;
    return false;
  }
  const t = HO_SO[i].taiLieu[j];
  const p = viTriNgauNhien();
  taoThe(id, 'doc imgcard', p.x, p.y, t.ten, HO_SO[i].ma + ' · bấm để phóng to', 0, t.banAnh);
  return true;
}

// ▸ Đánh dấu đã xem, ghim ảnh hoặc mở cửa sổ chữ
function moHoSo(i) {
  if (!game.daXem.includes(i)) game.daXem.push(i);
  hoSoDangMo = i;
  const h = HO_SO[i];
  veTuHoSo();
  capNhatThongKe();

  // Tài liệu có ảnh bản gốc: ghim ảnh lên bảng thay vì hiện chữ
  const coAnh = [],
    conLai = [];
  h.taiLieu.forEach((t, j) => (t.banAnh ? coAnh : conLai).push(j));
  if (coAnh.length) {
    const moi = coAnh.filter((j) => ghimAnh(i, j)).length;
    thongBao(
      moi ? 'Đã ghim lên bàn án. Bấm vào ảnh để phóng to.' : 'Ảnh đã có trên bàn. Bấm vào ảnh để phóng to.',
    );
  }
  if (!conLai.length) return; // hồ sơ chỉ có ảnh thì không mở cửa sổ chữ

  // Các tài liệu chưa có ảnh vẫn đọc bằng cửa sổ chữ như cũ
  $('#docTitle').textContent = h.ma + ' · ' + h.ten;
  $('#docTabs').innerHTML = conLai
    .map((j) => `<button class="tab" data-j="${j}">${h.taiLieu[j].ten}</button>`)
    .join('');
  hienTaiLieu(conLai[0]);
  $('#docModal').classList.add('show');
}

// Hiện nội dung một tài liệu trong cửa sổ đọc
function hienTaiLieu(j) {
  taiLieuDangMo = j;
  const t = HO_SO[hoSoDangMo].taiLieu[j];
  document
    .querySelectorAll('#docTabs .tab')
    .forEach((b) => b.classList.toggle('active', Number(b.dataset.j) === j));
  // Đổi [[id|chữ]] thành thẻ <mark> bấm được
  // ▸ Lưu ý: data.js hiện chưa có đoạn [[id|chữ]] nào
  const html = t.noiDung.replace(/\[\[(\w+)\|(.+?)\]\]/g, (_, id, chu) => {
    const got = game.manhMoi.includes(id) ? ' got' : '';
    return `<mark class="${got}" data-id="${id}">${chu}</mark>`;
  });
  $('#docPaper').innerHTML = `<h4>${t.ten}</h4><div class="meta">${t.thongTin}</div>${html}`;
}

$('#docTabs').addEventListener('click', (e) => {
  if (e.target.dataset.j !== undefined) hienTaiLieu(Number(e.target.dataset.j));
});

// ▸ Bấm chữ gạch vàng để nhặt manh mối
$('#docPaper').addEventListener('click', (e) => {
  const m = e.target.closest('mark');
  if (!m) return;
  const id = m.dataset.id;
  if (game.manhMoi.includes(id)) return thongBao('Manh mối này đã có trong sổ tay');
  game.manhMoi.push(id);
  m.classList.add('got');
  veSoTay();
  capNhatThongKe();
  thongBao('Đã nhặt manh mối mới');
});

// Nút "Ghim lên bảng" trong cửa sổ đọc
$('#btnPinDoc').addEventListener('click', () => {
  const id = 'doc' + hoSoDangMo + '-' + taiLieuDangMo;
  if (the[id]) return thongBao('Tài liệu đã có trên bàn');
  const t = HO_SO[hoSoDangMo].taiLieu[taiLieuDangMo];
  const p = viTriNgauNhien();
  taoThe(id, 'doc', p.x, p.y, t.ten, HO_SO[hoSoDangMo].ma);
  thongBao('Đã ghim lên bàn án');
});

// ===== Sổ tay =====
// Sổ tay manh mối và gợi ý: phần này đã bỏ khỏi play.html nên hiện không dùng tới
function veSoTay() {
  const goiY = game.goiY
    .map((g) => `<div class="clue" style="border-color:var(--gold)"><small>GỢI Ý</small>${g}</div>`)
    .join('');
  const ds = game.manhMoi
    .map(
      (id) =>
        `<div class="clue" data-id="${id}"><small>${MANH_MOI[id].nguon} · bấm để dán lên bàn</small>${MANH_MOI[id].noiDung}</div>`,
    )
    .join('');
  $('#clues').innerHTML =
    goiY + (ds || '<div class="empty">Chưa có manh mối. Mở hồ sơ và bấm vào chữ gạch vàng.</div>');
}

$('#clues').addEventListener('click', (e) => {
  const c = e.target.closest('.clue[data-id]');
  if (c) danGhiChu(MANH_MOI[c.dataset.id].noiDung);
});

$('#btnHint').addEventListener('click', () => {
  game.goiY.push(GOI_Y);
  game.diem -= 150;
  veSoTay();
  capNhatThongKe();
});
$('#btnNote').addEventListener('click', () => danGhiChu('Ghi chú mới...'));

// ===== Phiếu kết luận =====
// Bấm "Gửi kết quả": vẽ câu hỏi và 4 đáp án của chặng hiện tại
$('#btnSubmit').addEventListener('click', () => {
  const c = CHANG[game.chang];
  dapAnChon = null;
  $('#verdictBody').innerHTML =
    `<div class="v-ask"><span class="v-step">Chặng ${game.chang + 1}/${CHANG.length}</span>
       <p class="question" id="vQuestion">${c.cauHoi}</p></div>
     <div class="v-options" role="group" aria-labelledby="vQuestion">` +
    c.luaChon
      .map(
        (l, i) =>
          `<button type="button" class="option" data-dapan="${i}" aria-pressed="false"><b>${'ABCD'[i]}</b><span>${l}</span></button>`,
      )
      .join('') +
    `</div>`;
  $('#verdictMsg').textContent = 'Chọn một đáp án. Sai bị trừ 200 điểm.';
  // Chấm bài: sai trừ 200 điểm, đúng thì sang chặng (không cộng điểm)
  $('#btnSend').style.display = '';
  $('#verdictModal').classList.add('show');
});

// Chọn một đáp án
$('#verdictBody').addEventListener('click', (e) => {
  const o = e.target.closest('.option');
  if (!o) return;
  dapAnChon = Number(o.dataset.dapan);
  document.querySelectorAll('[data-dapan]').forEach((b) => {
    b.classList.toggle('chosen', b === o);
    b.classList.remove('wrong');
    b.setAttribute('aria-pressed', b === o);
  });
  $('#verdictMsg').textContent = 'Đã chọn đáp án ' + 'ABCD'[dapAnChon] + '.';
});

$('#btnSend').addEventListener('click', () => {
  const c = CHANG[game.chang];
  const msg = $('#verdictMsg');
  if (dapAnChon === null) {
    msg.textContent = 'Hãy chọn một đáp án.';
    return;
  }

  // ▸ Sai: trừ điểm (không xuống dưới 0)
  if (dapAnChon !== c.dapAn) {
    game.diem = Math.max(0, game.diem - 200);
    capNhatThongKe();
    document.querySelector(`[data-dapan="${dapAnChon}"]`)?.classList.add('wrong');
    msg.textContent = 'Kết luận sai, trừ 200 điểm. Hãy xem lại hồ sơ.';
    return;
  }
  // Đúng
  capNhatThongKe();
  // ▸ cuoi = đang ở chặng cuối
  const cuoi = game.chang === CHANG.length - 1;
  $('#verdictBody').innerHTML =
    `<div class="v-result"><span class="v-stamp">${cuoi ? 'Đã phá án' : 'Chính xác'}</span>
       <h4>${cuoi ? 'Vụ án khép lại' : 'Chặng ' + (game.chang + 1) + ' hoàn thành'}</h4>
       <p>${c.giaiThich}</p><p class="v-score">Điểm hiện tại: <b>${game.diem}</b></p></div>`;
  $('#btnSend').style.display = 'none';
  msg.textContent = cuoi ? 'Cảm ơn bạn đã phá án, thám tử.' : 'Bấm ✕ để sang chặng tiếp theo.';
  if (cuoi) {
    veChang(true);
    $('.g-top').classList.add('solved');
    $('#caseState').textContent = 'ĐÃ KẾT LUẬN';
  }
  // ▸ Chưa phải chặng cuối: chuyển sang chặng kế
  if (!cuoi) {
    game.chang++;
    $('#missionLabel').textContent = 'Chặng ' + (game.chang + 1);
    $('#missionText').textContent = CHANG[game.chang].nhiemVu;
    veChang();
  }
});

// ===== Xem ảnh phóng to =====
const anhLon = document.getElementById('anhLon');
const anhLonImg = document.getElementById('anhLonImg');
// ▸ Mở / đóng khung ảnh lớn
function moAnh(src, ten) {
  anhLonImg.src = src;
  anhLonImg.alt = ten;
  anhLonImg.classList.remove('full');
  document.getElementById('anhLonCap').textContent = ten;
  anhLon.classList.add('show');
}
function dongAnh() {
  anhLon.classList.remove('show');
  anhLonImg.classList.remove('full');
}
anhLon.addEventListener('click', (e) => {
  if (e.target === anhLonImg)
    anhLonImg.classList.toggle('full'); // bấm ảnh: xem cỡ gốc / vừa màn hình
  else if (!e.target.closest('#anhLonCap')) dongAnh(); // bấm nền hoặc nút ✕: đóng
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') dongAnh();
});

// ===== Đóng cửa sổ =====
// ▸ Đóng bằng nút ✕ hoặc bấm ra nền
document
  .querySelectorAll('.close')
  .forEach((b) => b.addEventListener('click', () => b.closest('.modal').classList.remove('show')));
document.querySelectorAll('.modal').forEach((m) =>
  m.addEventListener('pointerdown', (e) => {
    if (e.target === m) m.classList.remove('show');
  }),
);

// ===== Khởi động =====
// ▸ Đặt 5 thẻ nghi phạm, rồi vẽ tủ hồ sơ, tiến độ, điểm
NHAN_VAT.forEach((n, i) => taoThe(n.id, 'suspect', n.x, n.y + 20, n.ten, n.vaiTro, n.mau));
veTuHoSo();
veSoTay();
veChang();
capNhatThongKe();

// ===== Menu điện thoại (giống trang chủ) =====
document
  .getElementById('burger')
  .addEventListener('click', () => document.getElementById('menu').classList.toggle('open'));